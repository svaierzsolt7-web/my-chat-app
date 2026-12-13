"""Run with python -m unittest discover -s tests (Playwright and Chromium required)."""
import json
import re
import os
import shutil
import unittest
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
VERSION = json.loads((ROOT / "version.json").read_text())
ORIGIN = "https://nexus.test"
TEMPLATE = {
    "attempt": "5371c0a0-6a3c-4158-b149-02292c5729a4",
    "plan": {
        "name": "Friends", "description": "",
        "channels": [
            {"name": "welcome", "kind": "text", "category": "Club", "source": "welcome"},
            {"name": "lounge", "kind": "voice", "category": "Club", "source": "lounge"},
        ],
        "roles": [{"name": "Team", "source": "Team", "color": "#abcdef"}],
    },
}
CLIENT = """
window.supabase = {createClient: () => ({
    auth: {getSession: async () => ({data: {session: null}}), onAuthStateChange() {}},
    async removeChannel() {},
    functions: {async invoke(name, {body}) {
        const response = await fetch('/fixture/functions/' + name, {method: 'POST', body: JSON.stringify(body)});
        return response.ok ? {data: await response.json()} : {error: {context: response}};
    }},
    async rpc(name, args) {
        const response = await fetch('/fixture/rpc/' + name, {method: 'POST', body: JSON.stringify(args)});
        return response.json();
    }
})};
"""


class NexusBrowserTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = sync_playwright().start()
        cls.addClassCleanup(cls.pw.stop)
        cls.browser = cls.pw.chromium.launch(executable_path=shutil.which("chromium"))
        cls.addClassCleanup(cls.browser.close)

    def setUp(self):
        self.context = self.browser.new_context(service_workers="block")
        self.addCleanup(self.context.close)
        self.page = self.context.new_page()
        self.page.set_default_timeout(5000)
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.add_init_script(
            "localStorage.setItem('nx-release-notes-seen-v1', " + json.dumps(VERSION["version"]) + ")"
        )
        self.loaded = []
        self.invocations = []
        self.context.route("**/*", self.serve)
        self.preview = TEMPLATE
        self.preview_status = 200
        self.commit_result = {"data": "test-server"}
        self.cosmetics = {"gradient": "ocean", "frame": "orbit"}
        self.cosmetic_save_error = False
        self.tickets = [
            {"id": "other-ticket", "subject": "Other support request", "kind": "support",
             "state": "open", "message": "A separate request", "created_at": "2026-12-06T11:00:00Z"},
            {"id": "linked-ticket", "subject": "A linked support request", "kind": "support",
             "state": "closed", "message": "The original request", "response": "A reply from support",
             "created_at": "2026-12-06T10:00:00Z"},
        ]
        self.support_reply = None
        self.creator_catalogue = {"data": []}

    def serve(self, route):
        url = urlparse(route.request.url)
        if url.hostname == "cdn.jsdelivr.net":
            return route.fulfill(content_type="text/javascript", body=CLIENT)
        if url.hostname != "nexus.test":
            return route.abort()
        if url.path.startswith("/fixture/"):
            self.invocations.append((url.path, route.request.post_data_json))
            if url.path == "/fixture/functions/rapid-responder":
                return route.fulfill(status=self.preview_status, json=self.preview)
            if url.path == "/fixture/rpc/nx_creator_list":
                return route.fulfill(json=self.creator_catalogue)
            if url.path == "/fixture/rpc/nx_import_commit":
                return route.fulfill(json=self.commit_result)
            if url.path == "/fixture/rpc/nx_cosmetics_get":
                return route.fulfill(json={"data": self.cosmetics})
            if url.path == "/fixture/rpc/nx_badges_get":
                return route.fulfill(json={"data": []})
            if url.path == "/fixture/rpc/nx_notice_list":
                return route.fulfill(json={"data": [self.support_reply] if self.support_reply else []})
            if url.path == "/fixture/rpc/nx_notice_ack":
                if self.support_reply:
                    self.support_reply["acknowledged_at"] = "2026-12-06T12:01:00Z"
                return route.fulfill(json={"data": None})
            if url.path == "/fixture/rpc/nx_official_counts":
                return route.fulfill(json={"data": {"unread": 1, "open_tickets": 1}})
            if url.path == "/fixture/rpc/nx_support_list":
                return route.fulfill(json={"data": self.tickets})
            if url.path == "/fixture/rpc/nx_staff_access":
                return route.fulfill(json={"data": {"support": False}})
            if url.path == "/fixture/rpc/nx_cosmetics_save_v2":
                if self.cosmetic_save_error:
                    return route.fulfill(json={"error": {"message": "Temporary failure"}})
                self.cosmetics = {
                    ("animated_avatar" if key == "p_avatar" else key.removeprefix("p_")): value
                    for key, value in route.request.post_data_json.items()
                }
                return route.fulfill(json={"data": None})
            return route.fulfill(status=404, json={"error": "Unexpected API call"})
        self.loaded.append(url)
        path = (ROOT / (url.path.strip("/") or "index.html")).resolve()
        if path.is_relative_to(ROOT) and path.is_file():
            return route.fulfill(path=path)
        return route.fulfill(status=404)

    def load(self):
        self.page.goto(ORIGIN)
        self.page.wait_for_function("nxReleaseNotesReady")
        self.assertEqual(self.page.evaluate("[NX_VERSION, NX_BUILD]"),
                         [VERSION["version"], VERSION["build"]])
        self.assertEqual(self.page.locator(".version-mark").text_content(), "V" + VERSION["version"])
        self.assertEqual(self.page.locator(".nx-welcome-footer [data-nx-release-version]").text_content(), "V" + VERSION["version"])
        app = next(url for url in reversed(self.loaded) if url.path == "/app.js")
        self.assertEqual(parse_qs(app.query)["v"], [VERSION["version"]])

    def open_importer(self):
        self.load()
        # Supply a signed-in UI fixture. The production Create button runs the importer.
        self.page.evaluate("""() => {
            user = {id: 'test-user'};
            $('auth').hidden = true;
            $('app').hidden = false;
            refresh = async () => {};
            openServer = async id => { window.openedServer = id; };
        }""")
        if self.page.locator("#sidebarBtn").is_visible():
            self.page.locator("#sidebarBtn").click()
        self.page.get_by_role("button", name="Discover servers").click()
        self.page.get_by_role("button", name="Import a server template").click()
        self.page.get_by_label("Discord template link or code").fill("https://discord.new/Friends")
        self.page.get_by_label("I have permission").check()
        return self.page.get_by_role("button", name="Preview template")


    def test_combined_settings_search_and_switch(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        self.load()
        self.page.evaluate("""() => {
            user = {id: 'test-user'};
            $('auth').hidden = true; $('app').hidden = false;
            $('accountBtn').click();
        }""")
        self.page.get_by_label("Search settings", exact=True).fill("appearance accessibility")
        self.page.get_by_role("button", name="Accessibility", exact=True).click()
        switch = self.page.get_by_role("switch", name="Reduce motion")
        expect(switch).to_be_visible()
        switch.check()
        self.assertEqual(self.page.evaluate("document.documentElement.dataset.reduceMotion"), "true")
        motion = self.page.get_by_role("switch", name="Disable animated profile effects")
        motion.check()
        self.assertEqual(self.page.evaluate("document.documentElement.dataset.profileMotion"), "false")
        self.page.get_by_role("button", name="More appearance settings").click()
        original_motion = self.page.get_by_role("switch", name="Animate profile decorations, effects and GIF avatars")
        expect(original_motion).not_to_be_checked()
        original_motion.check()
        self.assertEqual(self.page.evaluate("document.documentElement.dataset.profileMotion"), "true")
        expect(self.page.get_by_role("switch", name="Reduce motion")).to_be_checked()
        self.assertEqual(self.errors, [])

    def test_sign_in_password_visibility(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        self.load()
        password = self.page.locator("#password")
        password.fill("local-fixture-password")
        show = self.page.get_by_role("button", name="Show password")
        show.click()
        expect(password).to_have_attribute("type", "text")
        expect(self.page.get_by_role("button", name="Hide password")).to_have_attribute("aria-pressed", "true")
        self.page.get_by_role("button", name="Register", exact=True).click()
        expect(password).to_have_attribute("type", "password")
        expect(show).to_have_attribute("aria-pressed", "false")
        expect(self.page.get_by_role("button", name="Register", exact=True)).to_have_attribute("aria-pressed", "true")
        self.assertEqual(self.errors, [])

    def open_support_reply(self, restricted=False):
        self.support_reply = {
            "id": "reply-notice", "action": "support_reply", "reason": "Support replied",
            "created_at": "2026-12-06T12:00:00Z", "acknowledged_at": None,
            "details": {"ticket_id": "linked-ticket", "ticket_subject": "A linked support request",
                        "response": "A reply from support"},
        }
        self.load()
        self.page.evaluate("""restricted => {
            user = {id:'test-user'};
            $('app').hidden = restricted;
            $('auth').hidden = !restricted;
            if (restricted) nxRestrictedUid = user.id;
        }""", restricted)
        if restricted:
            self.page.evaluate("message => nxNoticeShow(message)", self.support_reply)
        else:
            self.page.evaluate("nxOpenNoticeHistory()")
            self.page.get_by_role("button", name="View message").click()
        self.page.get_by_role("button", name="View support ticket", exact=True).click()

    def test_support_reply_opens_the_linked_ticket(self):
        self.open_support_reply()
        dialog = self.page.locator("#dialog")
        expect(dialog.get_by_text("The original request", exact=True)).to_be_visible()
        expect(dialog.get_by_text("A reply from support", exact=True)).to_be_visible()
        expect(dialog.get_by_text("Other support request", exact=True)).to_have_count(0)
        self.assertIn(("/fixture/rpc/nx_notice_ack", {"p_case": "reply-notice"}), self.invocations)
        self.assertIn(("/fixture/rpc/nx_support_list", {"p_staff": False}), self.invocations)

        dialog.get_by_role("button", name="All support tickets").click()
        expect(dialog.get_by_text("Other support request", exact=True)).to_be_visible()
        self.assertEqual(self.errors, [])

    def test_restricted_support_reply_opens_the_linked_ticket(self):
        self.open_support_reply(restricted=True)
        dialog = self.page.locator("#nxSafetyNoticeDialog")
        expect(dialog.get_by_role("heading", name="Support ticket", exact=True)).to_be_visible()
        expect(dialog.get_by_text("The original request", exact=True)).to_be_visible()
        expect(dialog.get_by_text("Other support request", exact=True)).to_have_count(0)
        dialog.get_by_role("button", name="Continue conversation").click()
        expect(dialog.get_by_text("Original ticket: A linked support request")).to_be_visible()
        expect(self.page.locator("#app")).to_be_hidden()
        self.assertEqual(self.errors, [])

    def test_missing_linked_ticket_falls_back_to_recent_requests(self):
        self.tickets.pop()
        self.open_support_reply()
        dialog = self.page.locator("#dialog")
        expect(dialog.get_by_text("This ticket is unavailable in your recent requests.")).to_be_visible()
        expect(dialog.get_by_text("Other support request", exact=True)).to_be_visible()
        self.assertEqual(self.errors, [])

    def test_mobile_navigation_and_discovery_filters(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        self.load()
        self.page.evaluate("""() => {
            user = {id: 'test-user'};
            $('auth').hidden = true; $('app').hidden = false;
            servers = [
                {id: 'ocean', name: 'Ocean Artists', is_public: true, description: 'Paint together'},
                {id: 'forest', name: 'Forest Friends', is_public: true},
                {id: 'private', name: 'Private Artists', is_public: false},
            ];
            memberships = [{server_id:'ocean', role:'member'}];
        }""")
        opener = self.page.locator("#sidebarBtn")
        opener.click()
        expect(self.page.locator("#closeSide")).to_be_focused()
        self.page.keyboard.press("Escape")
        expect(opener).to_be_focused()
        expect(opener).to_have_attribute("aria-expanded", "false")
        context_toggle = self.page.locator("#nxContextToggle")
        expect(context_toggle).to_have_attribute("aria-controls", "nxContext")
        context_toggle.click()
        expect(self.page.locator("#nxContextClose")).to_be_focused()
        expect(context_toggle).to_have_attribute("aria-expanded", "true")
        self.page.keyboard.press("Escape")
        expect(context_toggle).to_be_focused()
        expect(context_toggle).to_have_attribute("aria-expanded", "false")
        expect(self.page.locator("#nxContext")).to_be_hidden()
        opener.click()
        self.page.get_by_role("button", name="Discover servers").click()

        search = self.page.get_by_role("searchbox", name="Search public servers")
        search.fill("paint ocean")
        choose = self.page.get_by_label("Filter communities")
        choose.select_option("joined")
        expect(self.page.get_by_role("heading", name="Ocean Artists")).to_be_visible()
        expect(self.page.get_by_role("heading", name="Private Artists")).to_have_count(0)
        choose.select_option("new")
        expect(self.page.get_by_role("heading", name="No matching communities")).to_be_visible()
        self.page.evaluate("async () => { await setView('home'); await setView('discover'); }")
        expect(search).to_have_value("paint ocean")
        expect(choose).to_have_value("new")
        self.page.get_by_role("button", name="Clear filters").click()
        expect(search).to_be_focused()
        expect(choose).to_have_value("all")
        expect(self.page.get_by_role("heading", name="Forest Friends")).to_be_visible()
        self.page.evaluate("""async () => {
            friends = [{id:'friendship', requester:user.id, recipient:'alex', state:'pending'}];
            friendProfiles = new Map([['alex',{id:'alex', username:'Alex'}]]);
            await setView('home');
        }""")
        friend_search = self.page.get_by_role("searchbox", name="Search friends")
        friend_search.fill("Alex")
        outgoing = self.page.get_by_role("button", name="Sent", exact=True)
        outgoing.click()
        expect(outgoing).to_be_focused()
        expect(outgoing).to_have_attribute("aria-pressed", "true")
        expect(friend_search).to_have_value("Alex")
        expect(self.page.get_by_role("button", name="Cancel request to Alex")).to_be_visible()
        self.assertEqual(self.errors, [])

    def test_creator_catalogue_retry_keeps_incompatible_listing_manageable(self):
        self.load()
        self.creator_catalogue = {"error": {"message": "Catalogue temporarily unavailable"}}
        self.page.evaluate("user = {id: 'test-user'}; nxCreatorMarket()")
        expect(self.page.get_by_text("Could not load templates.")).to_be_visible()
        self.creator_catalogue = {"data": [
            {"id": "fixture-listing", "title": "Older example", "summary": "A legacy template.",
             "creator": "Luna", "mine": True, "visual_rule": "{}", "permissions": []},
        ]}
        self.page.get_by_role("button", name="Refresh catalogue").click()
        expect(self.page.get_by_text("Older example")).to_be_visible()
        expect(self.page.get_by_role("button", name="Report listing")).to_be_visible()
        expect(self.page.get_by_role("button", name="Remove listing")).to_be_visible()
        expect(self.page.get_by_role("button", name="Copy into my private draft")).to_have_count(0)
        self.assertEqual(self.errors, [])

    def test_dictation_cancels_pending_start_and_preserves_draft(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        self.load()
        self.page.evaluate("""() => {
            user = {id: 'test-user'};
            view = 'dm';
            dmId = 'test-friend';
            $('auth').hidden = true;
            $('app').hidden = false;
            $('chat').hidden = false;
            $('message').disabled = false;
            $('message').value = 'Hello world';
            $('message').setSelectionRange(5, 5);
            window.dictationStarts = 0;
            window.dictationAborts = 0;
            window.SpeechRecognition = class {
                get processLocally() { return this.local; }
                set processLocally(value) { this.local = value; }
                static available() {
                    return new Promise(resolve => { window.resolveSpeech = resolve; });
                }
                start() {
                    if (!this.processLocally) throw Error('Expected on-device recognition');
                    window.dictationStarts++;
                }
                abort() { window.dictationAborts++; }
            };
        }""")
        self.page.evaluate("nxMTools()")
        self.page.get_by_role("button", name="On-device dictation", exact=True).click()
        start = self.page.get_by_role("button", name="Start microphone dictation")
        start.click()
        expect(self.page.get_by_text("Checking on-device language support…")).to_be_visible()
        self.page.get_by_role("button", name="Stop microphone").click()
        self.page.evaluate("window.resolveSpeech('available')")
        expect(start).to_be_enabled()
        self.assertEqual(self.page.evaluate("window.dictationStarts"), 0)

        start.click()
        self.page.evaluate("window.resolveSpeech('available')")
        expect(self.page.get_by_text("Listening locally…")).to_be_visible()
        self.page.get_by_role("textbox", name="Editable dictated text").fill("Nexus")
        self.page.get_by_role("button", name="Insert into draft").click()
        expect(self.page.locator("#message")).to_have_value("Hello Nexus world")
        self.assertEqual(self.page.evaluate("window.dictationAborts"), 1)
        self.assertEqual(self.errors, [])

    def test_chat_jump_to_latest(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        self.load()
        self.page.evaluate("""() => {
            user = {id:'test-user'};
            view = 'dm'; dmId = 'fixture-dm';
            $('auth').hidden = true; $('app').hidden = false;
            $('main').hidden = true; $('chat').hidden = false;
            const history = $('history');
            for (let i = 0; i < 45; i++) history.append(el('p','message','Fixture message '+i));
            nxUpdateChatJump();
        }""")
        jump = self.page.get_by_role("button", name="Jump to latest")
        expect(jump).to_be_visible()
        jump.focus()
        self.page.keyboard.press("Enter")
        expect(jump).to_be_hidden()
        expect(self.page.locator("#history")).to_be_focused()
        self.assertTrue(self.page.locator("#history").evaluate(
            "(h) => h.scrollHeight - h.clientHeight - h.scrollTop < 1"
        ))
        self.page.evaluate("""() => {
            nxHistoryPages = [null, {created_at:'2026-01-01T00:00:00Z', id:'fixture'}];
            loadDM = async () => { window.loadedLatest = nxHistoryPages.length === 1; };
            nxUpdateChatJump();
        }""")
        expect(jump).to_be_visible()
        jump.click()
        self.assertTrue(self.page.evaluate("window.loadedLatest"))
        expect(jump).to_be_hidden()
        self.assertEqual(self.errors, [])

    def test_group_jump_to_latest(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        self.load()
        self.page.evaluate("""async () => {
            user = {id:'test-user'};
            $('auth').hidden = true; $('app').hidden = false;
            nxGroups = [{id:'fixture-group',state:'joined',name:'Friends'}];
            nxMEnhanceRows = async () => {};
            nxMGTyping = async () => {};
            rpc = async (name,args) => {
                if(name!=='nx_group_history')return null;
                return Array.from({length:100},(_,i)=>({
                    id:String(i),username:'Alex',sender_id:'alex',created_at:new Date().toISOString(),
                    body:(args.p_before?'Earlier':'Recent')+' message '+i
                }));
            };
            await nxOpenGroup('fixture-group');
        }""")
        history = self.page.locator("#nxGroupHistory")
        jump = self.page.get_by_role("button", name="Jump to latest")
        expect(jump).to_be_disabled()
        history.evaluate("(h) => { h.scrollTop = 0; }")
        expect(jump).to_be_enabled()
        jump.click()
        expect(jump).to_be_disabled()
        self.page.get_by_role("button", name="Older messages").click()
        expect(history.get_by_text("Earlier message 0", exact=True)).to_be_visible()
        expect(jump).to_be_enabled()
        jump.click()
        expect(history.get_by_text("Recent message 99", exact=True)).to_be_in_viewport()
        expect(jump).to_be_disabled()
        self.assertEqual(self.errors, [])

    def test_opening_server_restores_only_its_channel_draft(self):
        self.load()
        self.page.evaluate("""async () => {
            user = {id:'test-user'};
            me = {id:user.id, username:'Luna'};
            $('auth').hidden = true; $('app').hidden = false;
            const serverId = 'fixture-server';
            const channelId = '8363e6c5-ae34-4dff-9423-8762a1783a29';
            const dm = 'b8c24f07-1232-47ca-8dca-2961501ec65e';
            servers = [{id:serverId, name:'Friends'}];
            memberships = [{server_id:serverId, role:'owner'}];
            friends = [{id:dm, requester:user.id, recipient:'alex', state:'accepted'}];
            friendProfiles = new Map([['alex',{id:'alex', username:'Alex'}]]);
            db.from = table => {
                const query = {
                    select:() => query, eq:() => query, order:() => query,
                    then: resolve => resolve({data:table === 'nx_channels'
                        ? [{id:channelId, name:'general', kind:'text', category:'Chat'}] : []})
                };
                return query;
            };
            db.channel = () => { const sub = {on:() => sub, subscribe:() => sub}; return sub; };
            db.removeChannel = () => {};
            rpc = async () => null;
            loadMessages = loadDM = async () => {};
            nxWriteLocal('auto-draft-enabled',user.id,true);
            nxWriteLocal('auto-drafts',user.id,[{key:'server:'+channelId,text:'Server draft',at:1}]);
            await openDM(dm);
            $('message').value = 'Private DM draft';
            $('message').dispatchEvent(new Event('input',{bubbles:true}));
            await openServer(serverId);
        }""")
        expect(self.page.locator("#title")).to_have_text("# general")
        expect(self.page.locator("#message")).to_have_value("Server draft")
        self.page.evaluate("openDM(friends[0].id)")
        expect(self.page.locator("#message")).to_have_value("Private DM draft")
        self.assertEqual(self.errors, [])

    def test_reopened_conversation_subscribes_once(self):
        self.load()
        subscriptions = self.page.evaluate("""async () => {
            user = {id:'test-user'};
            me = {id:user.id, username:'Luna'};
            $('auth').hidden = true; $('app').hidden = false;
            friends = [{id:'friendship', requester:user.id, recipient:'alex', state:'accepted'}];
            friendProfiles = new Map([['alex',{id:'alex', username:'Alex'}]]);
            const active = new Set();
            const subscriptions = [];
            db.channel = name => {
                const sub = {on:() => sub, subscribe:() => {
                    active.add(sub);
                    subscriptions.push(name);
                    return sub;
                }};
                return sub;
            };
            db.removeChannel = sub => { active.delete(sub); };
            let finish;
            loadDM = () => new Promise(resolve => { finish = resolve; });
            const old = openDM('friendship');
            const finishOld = finish;
            await setView('home');
            const current = openDM('friendship');
            finish();
            await current;
            finishOld();
            await old;
            return {total: subscriptions.length, active: active.size};
        }""")
        self.assertEqual(subscriptions, {"total": 2, "active": 1})
        self.assertEqual(self.errors, [])

    def test_store_previews_and_equips_profile_cosmetics(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        self.page.emulate_media(reduced_motion="no-preference")
        self.load()
        self.page.evaluate("""() => {
            user = {id: 'test-user'};
            me = {id: user.id, username: 'Luna', bio: 'Here for the art.'};
            $('auth').hidden = true;
            $('app').hidden = false;
            $('myProfileBtn').click();
        }""")
        self.page.get_by_role("button", name="Store", exact=True).click()
        bundle = self.page.get_by_role("button", name="Preview Ocean Bloom Bundle")
        bundle.click()
        self.assertEqual(self.page.locator("#dialogBody").evaluate("(body) => body.scrollTop"), 0)
        preview = self.page.locator(".nx-store-live-preview")
        intro = preview.locator(".nx-full-profile-effect")
        expect(intro).to_have_attribute("data-theme", "ocean_bloom")
        expect(intro.locator(".nx-illustrated-fx")).to_have_count(1)
        expect(intro.locator(".nx-cinematic-fx-back")).to_have_count(1)
        expect(intro.locator(".nx-articulated-reveal")).to_have_css("animation-name", "none")
        self.page.wait_for_function("document.querySelector('.nx-articulated-reveal')?.naturalWidth === 144")
        expect(intro).not_to_have_class(re.compile(r"nx-effect-loading"))
        expect(intro).to_have_css("animation-duration", "8s")
        expect(preview.get_by_text("Here for the art.")).to_be_visible()

        replay = self.page.get_by_role("button", name="Replay effect · 8 seconds")
        intro.evaluate("(layer) => { window.previousIntro = layer; }")
        replay.click()
        self.assertTrue(intro.evaluate("(layer) => layer !== window.previousIntro"))
        expect(intro).to_have_count(0, timeout=15000)

        frame = self.page.get_by_role("button", name="Profile Frame", exact=True)
        replay.click()
        expect(intro.locator(".nx-articulated-reveal")).to_be_visible()
        frame.click()
        expect(intro).to_have_count(0)
        expect(frame).to_have_attribute("aria-pressed", "true")
        expect(preview.locator(".nx-illustrated-trim")).to_have_count(1)
        expect(replay).to_be_hidden()
        self.page.get_by_role("button", name="Equip for free", exact=True).click()
        expect(self.page.get_by_role("button", name="Equipped", exact=True)).to_be_disabled()
        self.assertEqual(self.cosmetics["profile_frame"], "ocean_bloom")
        self.assertEqual(self.cosmetics["frame"], "orbit")
        self.assertEqual(self.cosmetics["gradient"], "ocean")
        self.assertEqual(self.cosmetics["effect"], "none")

        self.page.emulate_media(reduced_motion="reduce")
        self.page.get_by_role("button", name="Full bundle", exact=True).click()
        expect(replay).to_be_visible()
        replay.click()
        expect(self.page.get_by_text("Your device has reduced motion enabled.")).to_be_visible()
        expect(intro).to_have_count(0)
        self.page.get_by_role("button", name="Equip bundle", exact=True).click()
        expect(self.page.get_by_role("button", name="Equipped", exact=True)).to_be_disabled()
        self.page.get_by_role("button", name="Back to store").click()
        expect(bundle).to_be_focused()

        self.page.get_by_role("button", name="Close dialog").click()
        self.page.emulate_media(reduced_motion="no-preference")
        self.page.locator("#myProfileBtn").click()
        actual_profile = self.page.locator(".nx-profile-v2")
        expect(actual_profile.locator(".nx-full-profile-effect")).to_have_attribute(
            "data-theme", "ocean_bloom"
        )
        expect(actual_profile.get_by_role("button", name="Edit profile")).to_be_visible()

        self.page.reload()
        self.page.wait_for_function("nxReleaseNotesReady")
        self.page.evaluate("""() => {
            user = {id:'other-viewer'};
            openProfile({id:'test-user', username:'Luna', bio:'Here for the art.'});
        }""")
        expect(actual_profile.locator(".nx-articulated-reveal")).to_be_visible()
        expect(actual_profile.locator(".nx-full-profile-effect")).to_have_attribute("data-theme", "ocean_bloom")
        self.assertEqual(self.errors, [])

    def test_profile_editor_combines_identity_images_and_styles(self):
        self.page.set_viewport_size({"width": 390, "height": 860})
        self.load()
        self.page.evaluate("""() => {
            user = {id: 'test-user'};
            me = {id: user.id, username: 'Luna', bio: 'Original bio', avatar_style:'initial'};
            db.from = name => ({update: patch => ({eq: async (column, id) => {
                (window.profilePatches ||= []).push({name, patch, column, id});
                return {data: null, error: null};
            }})});
            refresh = async () => {};
            $('auth').hidden = true;
            $('app').hidden = false;
            $('myProfileBtn').click();
        }""")
        self.page.get_by_role("button", name="Edit profile").click()
        editor = self.page.locator(".nx-profile-studio")
        save = editor.get_by_role("button", name="Save changes")
        expect(save).to_be_disabled()
        editor.get_by_label("Display name").fill("Winter_Luna")
        editor.get_by_label("About me").fill("New winter profile")
        editor.get_by_role("button", name="Images", exact=True).click()
        editor.get_by_label("Avatar file", exact=True).set_input_files(ROOT / "icon-192.png")
        expect(editor.get_by_role("button", name="Remove avatar", exact=True)).to_be_visible()
        editor.get_by_role("button", name="Use game avatar").click()
        editor.get_by_role("button", name="Styles", exact=True).click()
        editor.get_by_role("button", name="Nameplates", exact=True).click()
        editor.get_by_role("button", name="Snow Bloom Frost", exact=True).click()
        editor.get_by_role("button", name="Effects", exact=True).click()
        editor.get_by_role("button", name="Snow Bloom Frost", exact=True).click()
        editor.get_by_role("button", name="Preview", exact=True).click()
        preview = editor.locator(".nx-studio-preview")
        expect(preview.get_by_role("heading", name="Winter_Luna")).to_be_visible()
        expect(preview.get_by_text("New winter profile")).to_be_visible()
        expect(preview.locator(".avatar")).to_contain_text("🎮")
        expect(preview.locator(".nx-nameplate-trim")).to_have_attribute("data-theme", "snow_bloom")
        expect(preview.locator(".nx-articulated-reveal")).to_be_visible()
        self.assertEqual(preview.locator(".nx-full-profile-effect").evaluate(
            "layer => getComputedStyle(layer).zIndex"), "9")
        expect(editor.get_by_label("About me")).to_be_hidden()
        self.assertIsNone(self.page.evaluate("window.profilePatches"))

        self.cosmetic_save_error = True
        save.click()
        expect(self.page.locator("#dialogError")).to_contain_text("Profile details saved")
        patches = self.page.evaluate("window.profilePatches")
        self.assertEqual(patches, [{
            "name": "profiles", "column": "id", "id": "test-user",
            "patch": {"username": "Winter_Luna", "bio": "New winter profile", "avatar_style": "game"},
        }])
        self.cosmetic_save_error = False
        self.cosmetics["gradient"] = "midnight"
        save.click()
        expect(editor.get_by_text("Profile saved", exact=True)).to_be_visible()
        expect(save).to_be_disabled()
        self.assertEqual(self.page.evaluate("window.profilePatches"), patches)
        self.assertEqual(self.cosmetics["nameplate"], "snow_bloom")
        self.assertEqual(self.cosmetics["effect"], "snow_bloom")
        self.assertEqual(self.cosmetics["gradient"], "midnight")

        editor.get_by_role("button", name="Identity", exact=True).click()
        editor.get_by_label("Display name").fill("Unsaved")
        self.page.once("dialog", lambda dialog: dialog.dismiss())
        self.page.get_by_role("button", name="Close dialog").click()
        expect(editor).to_be_visible()
        editor.get_by_role("button", name="Discard changes").click()
        expect(editor.get_by_label("Display name")).to_have_value("Winter_Luna")
        expect(save).to_be_disabled()
        self.assertEqual(self.errors, [])


    def test_builtin_animated_profile_collections(self):
        self.page.set_viewport_size({"width": 390, "height": 860})
        self.page.emulate_media(reduced_motion="no-preference")
        self.load()
        self.page.evaluate("""() => {
            user = {id:'test-user'};
            me = {id:user.id, username:'Luna', bio:'Here for the art.', avatar_style:'initial'};
            db.from = () => ({update: () => ({eq: async () => ({data:null,error:null})})});
            refresh = async () => {};
            $('auth').hidden=true; $('app').hidden=false;
            $('myProfileBtn').click();
        }""")
        self.page.get_by_role("button", name="Edit profile").click()
        editor = self.page.locator(".nx-profile-studio")
        editor.get_by_role("button", name="Images", exact=True).click()
        editor.get_by_role("button", name="Use Aurora Fox animated avatar").click()
        expect(editor.get_by_role("button", name="Remove animated avatar", exact=True)).to_be_visible()
        editor.get_by_role("button", name="Use Aurora Fox animated banner").click()
        expect(editor.get_by_role("button", name="Remove banner", exact=True)).to_be_visible()
        editor.get_by_role("button", name="Preview", exact=True).click()
        card = editor.locator(".nx-studio-preview .profile-hero")
        avatar = card.locator(".avatar .nx-animated-avatar")
        banner = card.locator(".profile-banner .nx-profile-cover")
        expect(avatar).to_have_attribute("src", re.compile(r"^data:image/gif;base64,"))
        expect(banner).to_have_attribute("src", re.compile(r"^data:image/gif;base64,"))
        editor.get_by_role("button", name="Save changes").click()
        expect(editor.get_by_text("Profile saved", exact=True)).to_be_visible()
        self.assertTrue(self.cosmetics["animated_avatar"].startswith("data:image/gif;base64,"))
        self.assertTrue(self.cosmetics["banner"].startswith("data:image/gif;base64,"))
        self.page.emulate_media(reduced_motion="reduce")
        expect(avatar).to_have_count(0)
        expect(banner).to_have_count(0)
        expect(card.locator(".avatar > img")).to_have_attribute("src", re.compile(r"^data:image/jpeg;base64,"))
        self.assertEqual(self.errors, [])

    def test_profile_cosmetics_fit_the_name_and_content(self):
        self.page.set_viewport_size({"width": 320, "height": 780})
        self.load()
        self.cosmetics.update(dict.fromkeys(
            ("frame", "nameplate", "profile_frame"), "snow_bloom"
        ))
        self.page.evaluate("""() => {
            user = {id: 'test-user'};
            me = {id: user.id, username: 'Li', avatar_style:'game', bio:'Here for the art.'};
            $('auth').hidden = true;
            $('app').hidden = false;
            $('myProfileBtn').click();
        }""")
        self.page.get_by_role("button", name="Store", exact=True).click()
        self.page.get_by_role("button", name="Preview Snow Bloom Frost Bundle").click()
        preview = self.page.locator(".nx-store-live-preview")
        plate = preview.locator(".nx-profile-nameplate")
        expect(plate.locator(".nx-nameplate-trim")).to_have_attribute("data-theme", "snow_bloom")
        expect(plate.locator("bdi")).to_have_text("Li")
        expect(preview.locator(".avatar")).to_contain_text("🎮")
        short = plate.bounding_box()
        long_name = "Leg3nd_Zsolt_Enchanted_Winter_🌙"
        long_bio = "https://example.test/" + "winter-art-" * 16
        self.page.evaluate("""([username,bio]) => { me = {...me, username, bio}; }""", [long_name, long_bio])
        self.page.get_by_role("button", name="Back to store").click()
        self.page.get_by_role("button", name="Preview Snow Bloom Frost Bundle").click()
        expect(plate.locator(".nx-nameplate-trim")).to_be_visible()
        expect(plate.locator("bdi")).to_have_text(long_name)
        long = plate.bounding_box()
        self.assertGreaterEqual(long["width"], short["width"])
        self.assertGreater(long["height"], short["height"])
        expect(preview.locator(".nx-profile-bio")).to_have_text(long_bio)
        self.assertTrue(preview.evaluate("""card => {
            const content = card.querySelector('.profile-content');
            const art = card.querySelector('.avatar .nx-loop-decoration').getBoundingClientRect();
            const plate = card.querySelector('.nx-profile-nameplate').getBoundingClientRect();
            const name = card.querySelector('bdi');
            const trim = card.querySelector('.nx-illustrated-trim');
            const crest = getComputedStyle(trim,'::after');
            const top = getComputedStyle(trim,'::before');
            const nameBox = name.getBoundingClientRect();
            const shell = card.getBoundingClientRect(), frame = trim.getBoundingClientRect();
            if(Math.abs(shell.top - frame.top) > 2 || parseFloat(top.height) < 8 ||
                parseFloat(crest.width) >= shell.width || nameBox.left < plate.left ||
                nameBox.right > plate.right) return false;
            return content.scrollWidth === content.clientWidth && art.bottom <= plate.top + 1 &&
                name.scrollWidth === name.clientWidth;
        }"""))
        self.page.get_by_role("button", name="Close dialog").click()
        self.page.evaluate("me = {...me, username: 'متأمل النجوم 🌙'}")
        self.page.locator("#myProfileBtn").click()
        profile = self.page.locator(".nx-profile-v2")
        expect(profile.locator(".nx-nameplate-trim")).to_be_visible()
        expect(profile.locator(".nx-profile-nameplate bdi")).to_have_css("direction", "rtl")
        self.assertEqual(self.errors, [])

    def test_visual_release_history(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        self.load()
        self.page.evaluate("nxOpenReleaseNotes(true)")
        expect(self.page.get_by_role("heading", name="What’s new in Nexus", exact=True)).to_be_visible()
        expect(self.page.locator("#nxReleaseList img").first).to_be_visible()
        self.page.get_by_role("button", name="View all updates").click()
        expect(self.page.get_by_role("heading", name="Update history", exact=True)).to_be_visible()
        self.page.get_by_label("Search update history").fill("V15.3")
        expect(self.page.locator("#nxReleaseList article")).to_have_count(1)
        expect(self.page.get_by_role("heading", name="Make Nexus yours", exact=True)).to_be_visible()
        self.page.get_by_role("button", name="Latest highlights").click()
        expect(self.page.get_by_role("heading", name="What’s new in Nexus", exact=True)).to_be_visible()
        self.page.get_by_role("button", name="Got it").click()
        self.assertEqual(self.errors, [])

    def test_import_selection_and_retry(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        preview = self.open_importer()
        importer, = [url for url in self.loaded if url.path == "/discord-import.js"]
        self.assertRegex(parse_qs(importer.query)["v"][0], r"^\d+\.\d+\.\d+$")
        expect(preview).to_be_enabled()
        self.page.get_by_label("Discord template link or code").press("Enter")
        expect(self.page.get_by_text("Template loaded.", exact=False)).to_be_visible()
        self.assertEqual(self.invocations, [("/fixture/functions/rapid-responder", {"template": "Friends"})])
        self.page.get_by_label("Import channel lounge").uncheck()
        self.page.get_by_label("New Nexus server name").fill("Nexus Friends")
        commit = self.page.get_by_role("button", name="Import private server")
        expect(commit).to_be_disabled()
        self.page.get_by_label("I understand the permission differences").check()
        self.commit_result = {"error": {"message": "Temporary commit failure"}}
        commit.click()
        expect(self.page.locator("#dialogError")).to_have_text("Temporary commit failure")
        self.commit_result = {"data": "test-server"}
        commit.click()
        self.page.wait_for_function("window.openedServer === 'test-server'")
        expected = ("/fixture/rpc/nx_import_commit", {
            "p_attempt": TEMPLATE["attempt"],
            "p_plan": {"name": "Nexus Friends", "description": "",
                       "channels": [{"name": "welcome", "kind": "text", "category": "Club"}],
                       "roles": [{"name": "Team", "color": "#abcdef"}]},
        })
        self.assertEqual(self.invocations[1:], [expected, expected])
        self.assertEqual(self.errors, [])

    def test_preview_errors_and_recovery(self):
        preview = self.open_importer()
        messages = [
            (401, {}, "Your session could not be verified"),
            (404, {"message": "Requested function was not found"}, "temporarily unavailable"),
            (404, {"error": "Template not found"}, "Template not found"),
            (200, {"message": "Hello"}, "did not receive a valid template preview"),
            (200, {"error": "Template unavailable"}, "Template unavailable"),
            (200, {**TEMPLATE, "skipped": {}}, "did not receive a valid template preview"),
        ]
        for status, body, expected in messages:
            self.preview_status, self.preview = status, body
            preview.click()
            expect(self.page.locator("#dialogError")).to_contain_text(expected)
            expect(self.page.get_by_role("button", name="Import private server")).to_have_count(0)
        self.preview = TEMPLATE
        preview.click()
        expect(self.page.get_by_label("New Nexus server name")).to_have_value("Friends")
        self.page.get_by_label("Discord template link or code").fill("https://discord.gg/Friends")
        preview.click()
        expect(self.page.locator("#dialogError")).to_contain_text("not a normal invite")
        self.assertEqual(len(self.invocations), len(messages) + 1)
        self.assertEqual(self.errors, [])

    def test_session_change_during_refresh(self):
        preview = self.open_importer()
        preview.click()
        self.page.get_by_label("I understand the permission differences").check()
        self.page.evaluate("""() => {
            refresh = async () => { user = null; epoch++; };
        }""")
        self.page.get_by_role("button", name="Import private server").click()
        self.page.wait_for_function("user === null")
        self.assertIsNone(self.page.evaluate("window.openedServer"))
        self.assertEqual(self.errors, [])

    def test_transparent_avatar_decorations_follow_motion_preferences(self):
        self.page.set_viewport_size({"width": 1440, "height": 960})
        self.page.emulate_media(reduced_motion="no-preference")
        self.load()
        self.cosmetics.update({"nameplate": "snow_bloom"})
        self.page.evaluate("""() => {
            user = {id: '2270a286-ce5a-466e-894d-441181f58c2e'};
            me = {id: user.id, username: 'Luna', avatar_style: 'game'};
            $('auth').hidden = true;
            $('app').hidden = false;
            updateIdentity();
            nxOpenProfileEditor('styles');
        }""")
        studio = self.page.locator(".nx-profile-studio")
        preview = studio.locator(".nx-studio-preview .avatar .nx-loop-decoration img")
        expect(preview).to_have_attribute("src", "./assets/decorations/violet-orbit.png")
        self.page.wait_for_function("""() => document.querySelector(
            '.nx-studio-preview .nx-loop-decoration img')?.naturalWidth === 112""")
        studio.get_by_role("button", name="Halo", exact=True).click()
        expect(preview).to_have_attribute("src", "./assets/decorations/solar-crown.webp")
        studio.get_by_role("button", name="Prism", exact=True).click()
        expect(preview).to_have_attribute("src", "./assets/decorations/mint-aurora.webp")
        self.page.emulate_media(reduced_motion="reduce")
        expect(preview).to_have_attribute("src", "./assets/decorations/mint-aurora-still.webp")
        studio.get_by_role("button", name="Save changes").click()
        expect(studio.get_by_text("Profile saved", exact=True)).to_be_visible()
        self.assertEqual(self.cosmetics["frame"], "prism")
        account = self.page.locator("#avatar .nx-loop-decoration img")
        expect(account).to_have_attribute("src", "./assets/decorations/mint-aurora-compact-still.webp")
        self.page.emulate_media(reduced_motion="no-preference")
        expect(account).to_have_attribute("src", "./assets/decorations/mint-aurora-compact.webp")

        self.page.get_by_role("button", name="Close dialog").click()
        self.page.evaluate("""() => {
            const peer = {id: '2b7deb7a-ef77-4fa0-a58e-75d1036505b1', username: 'Ray'};
            friends = [{id: 'dm', requester: user.id, recipient: peer.id, state: 'accepted'}];
            friendProfiles.set(peer.id, peer);
            view = 'dm'; dmId = 'dm';
            $('title').textContent = '@ ' + peer.username;
            drawSidebar();
            nxCallPeople({peers: new Map()}, $('main'));
        }""")
        dm = self.page.get_by_role("button", name="Open profile of Ray")
        expect(dm.locator(".nx-loop-decoration img")).to_have_attribute(
            "src", "./assets/decorations/mint-aurora-compact.webp"
        )
        title = self.page.locator("#title")
        expect(title.locator(".nx-worn-plate-motion")).to_have_attribute("data-theme", "snow_bloom")
        voice = self.page.locator(".voice-person")
        expect(voice.locator(".nx-loop-decoration img")).to_have_attribute(
            "src", "./assets/decorations/mint-aurora-compact.webp"
        )
        expect(voice.locator(".nx-worn-plate-motion")).to_have_attribute("data-theme", "snow_bloom")
        self.page.evaluate("""() => { view = 'friends'; dmId = null; drawSidebar(); }""")
        expect(title.locator(".nx-worn-plate-motion")).to_have_count(0)

        self.page.evaluate("nxStyleGallery()")
        self.page.get_by_role("button", name="Decorations", exact=True).click()
        thumbnails = self.page.locator(".nx-store-product .nx-loop-decoration img")
        expect(thumbnails).to_have_count(9)
        self.page.evaluate("""() => {
            document.documentElement.dataset.profileMotion = 'false';
            nxRefreshProfileMotion();
        }""")
        expect(self.page.locator('.nx-store-product img[src*="-still."]')).to_have_count(9)
        self.assertEqual(self.errors, [])

    def test_cinematic_collection_avatar(self):
        self.load()
        self.page.emulate_media(reduced_motion="no-preference")
        self.page.evaluate("""() => {
            document.documentElement.dataset.profileMotion = 'true';
            document.documentElement.dataset.reduceMotion = 'false';
            const host = document.createElement('div');
            host.id = 'nx-cinematic-test';
            host.style.cssText = 'position:fixed;left:20px;top:20px;width:80px;height:80px;z-index:99999';
            host.append(nxLoopDecoration('ocean_bloom'));
            document.body.append(host);
        }""")
        host = self.page.locator("#nx-cinematic-test .nx-cinematic-decoration")
        expect(host).to_have_attribute("data-theme", "ocean_bloom")
        self.assertIn("cinematic-ocean-bloom-art.webp", host.evaluate("(n) => getComputedStyle(n, '::before').backgroundImage"))
        img = host.locator("img")
        expect(img).to_have_attribute("src", "./assets/decorations/articulated-ocean-bloom.png")
        self.page.wait_for_function("document.querySelector('#nx-cinematic-test img')?.naturalWidth === 112")
        self.page.emulate_media(reduced_motion="reduce")
        expect(img).to_have_attribute("src", "./assets/decorations/articulated-ocean-bloom-still.png")
        self.assertEqual(self.errors, [])

    def test_decoration_visibility_and_reduced_motion(self):
        self.load()
        self.page.emulate_media(reduced_motion="no-preference")
        self.page.evaluate("""() => {
            document.documentElement.dataset.profileMotion = 'true';
            document.documentElement.dataset.reduceMotion = 'false';
            const host = document.createElement('div');
            host.id = 'nx-loop-visibility-test';
            host.style.cssText = 'position:fixed;left:10px;top:10px;width:64px;height:64px;z-index:99999';
            host.append(nxLoopDecoration('prism'));
            document.body.append(host);
        }""")
        img = self.page.locator("#nx-loop-visibility-test img")
        expect(img).to_have_attribute("src", "./assets/decorations/mint-aurora.webp")
        self.page.evaluate("document.getElementById('nx-loop-visibility-test').style.top = '-1000px'")
        expect(img).to_have_attribute("src", "./assets/decorations/mint-aurora-still.webp")
        self.page.evaluate("document.getElementById('nx-loop-visibility-test').style.top = '10px'")
        expect(img).to_have_attribute("src", "./assets/decorations/mint-aurora.webp")
        self.page.emulate_media(reduced_motion="reduce")
        expect(img).to_have_attribute("src", "./assets/decorations/mint-aurora-still.webp")
        self.page.emulate_media(reduced_motion="no-preference")
        expect(img).to_have_attribute("src", "./assets/decorations/mint-aurora.webp")
        self.page.evaluate("""() => {
            const host = document.getElementById('nx-loop-visibility-test');
            host.remove();
            window.nxTestDetachedHost = host;
        }""")
        self.page.wait_for_function("!nxLoopVisibility.has(window.nxTestDetachedHost.querySelector('img'))")
        self.page.evaluate("document.body.append(window.nxTestDetachedHost)")
        expect(img).to_have_attribute("src", "./assets/decorations/mint-aurora.webp")
        self.assertEqual(self.errors, [])

    def test_every_bundle_uses_its_own_playable_scene(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        self.load()
        self.page.evaluate("""() => {
            user = {id:'test-user'};
            me = {id:user.id, username:'A_Long_Username_For_Every_Collection', bio:'Profile readability'};
            $('auth').hidden=true;
            $('app').hidden=false;
            nxStyleGallery();
        }""")
        themes = self.page.evaluate(
            "Object.entries(NX_PREMIUM_THEMES).map(([id, theme]) => [id, theme.name])"
        )
        for theme, title in themes:
            with self.subTest(theme=theme):
                self.page.get_by_role("button", name=f"Preview {title} Bundle").click()
                preview = self.page.locator(".nx-store-live-preview")
                effect = preview.locator(".nx-full-profile-effect")
                expect(effect).to_have_attribute("data-theme", theme)
                image = effect.locator(".nx-articulated-reveal")
                expect(image).to_have_attribute("src", re.compile(r"^blob:"))
                expect(effect).not_to_have_class(re.compile(r"nx-effect-loading"))
                self.assertGreater(image.evaluate("(image) => image.naturalWidth"), 100)
                expect(preview.locator(".nx-nameplate-trim")).to_have_attribute("data-theme", theme)
                expect(preview.locator(".nx-illustrated-trim")).to_have_attribute("data-theme", theme)
                expect(preview.locator(".nx-bundle-cover")).to_be_visible()
                expect(preview.locator(".avatar .nx-loop-decoration")).to_have_attribute("data-theme", theme)
                self.assertTrue(preview.evaluate("""card => {
                    const plate = card.querySelector('.nx-profile-nameplate');
                    const name = plate.querySelector('bdi');
                    const crest = getComputedStyle(card.querySelector('.nx-illustrated-trim'), '::after');
                    return plate.scrollWidth === plate.clientWidth && name.scrollWidth === name.clientWidth &&
                        crest.backgroundImage.includes('frame-crest-') &&
                        getComputedStyle(card.querySelector('.nx-profile-heading')).display === 'flex';
                }"""))
                self.page.get_by_role("button", name="Back to store").click()
                expect(effect).to_have_count(0)
                self.page.wait_for_function("nxActiveIntros.size === 0")
        self.assertEqual(self.errors, [])

    def test_effect_replay_falls_back_and_releases_decoder(self):
        self.load()
        self.page.evaluate("""() => {
            window.revokedIntros = [];
            const revoke = URL.revokeObjectURL.bind(URL);
            URL.revokeObjectURL = url => { window.revokedIntros.push(url); revoke(url); };
            user = {id:'test-user'};
            me = {id:user.id,username:'Sol'};
            $('auth').hidden=true;
            $('app').hidden=false;
            nxStyleGallery();
        }""")
        self.page.get_by_role("button", name="Preview Solar Crown Bundle").click()
        effect = self.page.locator(".nx-store-live-preview .nx-full-profile-effect")
        media = effect.locator(".nx-articulated-reveal")
        expect(media).to_have_attribute("src", re.compile(r"^blob:"))
        first = media.get_attribute("src")
        replay = self.page.get_by_role("button", name="Replay effect · 8 seconds")
        replay.click()
        expect(media).to_have_attribute("src", re.compile(r"^blob:"))
        self.assertNotEqual(media.get_attribute("src"), first)
        self.assertIn(first, self.page.evaluate("window.revokedIntros"))
        self.page.context.route("**/cycles-solar-crown.webp", lambda route: route.abort())
        replay.click()
        expect(effect).not_to_have_class(re.compile(r"nx-effect-loading|nx-cycles-intro"))
        expect(self.page.get_by_text("Playing profile effect.")).to_be_visible()
        self.page.context.route("**/reveal-solar-crown.png", lambda route: route.abort())
        replay.click()
        still = effect.locator(".nx-effect-still")
        expect(still).to_have_attribute("src", "./assets/decorations/cycles-solar-crown-still.webp")
        expect(still).to_be_visible()
        expect(self.page.get_by_text("Animation unavailable.", exact=False)).to_be_visible()
        self.page.get_by_role("button", name="Close dialog").click()
        expect(effect).to_have_count(0)
        self.assertEqual(self.page.evaluate("nxActiveIntros.size"), 0)
        self.assertEqual(self.errors, [])

    def test_member_profile_waits_for_frames_and_replays_after_loading_error(self):
        self.load()
        self.page.route("**/reveal-midnight-hare.png", lambda route: route.abort())
        self.cosmetics = {"effect": "midnight_hare"}
        self.page.evaluate("""() => {
            user = {id:'viewer'};
            openProfile({id:'effect-owner', username:'Member', bio:'Full member profile'});
        }""")
        profile = self.page.locator(".nx-profile-v2")
        expect(profile.locator(".nx-effect-still")).to_be_visible()
        self.assertIsNone(profile.evaluate("card => card._nxIntroPlayed || null"))
        self.page.unroute("**/reveal-midnight-hare.png")
        replay = self.page.get_by_role("button", name="Replay profile effects")
        replay.click()
        expect(self.page.get_by_text("Playing profile effect.")).to_be_visible()
        self.assertEqual(profile.evaluate("card => card._nxIntroPlayed"), "midnight_hare")
        first = profile.locator(".nx-articulated-reveal").get_attribute("src")
        profile.evaluate("""card => {
            const {profile, data} = card._nxCosmeticSnapshot;
            nxPaintCosmetics(card, profile, data);
        }""")
        expect(profile.locator(".nx-articulated-reveal")).to_have_attribute("src", first)
        replay.click()
        expect(profile.locator(".nx-articulated-reveal")).to_have_attribute("src", re.compile(r"^blob:"))
        self.assertNotEqual(profile.locator(".nx-articulated-reveal").get_attribute("src"), first)
        self.page.emulate_media(reduced_motion="reduce")
        expect(profile.locator(".nx-full-profile-effect")).to_have_count(0)
        replay.click()
        expect(self.page.get_by_text("Your device has reduced motion enabled.")).to_be_visible()
        self.page.emulate_media(reduced_motion="no-preference")
        self.page.evaluate("""() => {
            document.documentElement.dataset.profileMotion = 'false';
            nxRefreshProfileMotion();
        }""")
        replay.click()
        expect(self.page.get_by_text("Profile animations are turned off in Nexus Appearance.")).to_be_visible()
        expect(profile.locator(".nx-full-profile-effect")).to_have_count(0)
        self.assertEqual(self.errors, [])

    def test_all_profile_effect_ids_render_moving_frames(self):
        self.page.set_viewport_size({"width": 1440, "height": 900})
        self.check_profile_effect_frames()

    def test_android_emulation_renders_all_profile_effects(self):
        mobile = self.browser.new_context(**self.pw.devices["Pixel 7"], service_workers="block")
        self.addCleanup(mobile.close)
        mobile.route("**/*", self.serve)
        self.page = mobile.new_page()
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.check_profile_effect_frames()

    def check_profile_effect_frames(self):
        self.load()
        self.page.evaluate("""() => {
            user = {id:'fixture-owner'};
            const card = profileCard({id:user.id, username:'Effect owner'}, null, false);
            modal('Profile effects').append(card);
            nxPaintCosmetics(card, {id:user.id, username:'Effect owner'}, {});
        }""")
        effects = self.page.evaluate("""() =>
            [...NX_COSMETIC_CHOICES.effect, ...NX_CEO_STYLES.effect]
                .map(([id]) => [id, nxArtTheme(id, 'effect')]).filter(([, theme]) => theme)""")
        self.assertEqual(len(effects), 12)
        for effect, theme in effects:
            with self.subTest(effect=effect):
                self.assertTrue(self.page.evaluate(
                    "effect => nxPlayIntroEffect(document.querySelector('.nx-cosmetic-profile'), effect)",
                    effect,
                ))
                image = self.page.locator(".nx-articulated-reveal")
                expect(image).to_be_visible()
                expect(image.locator("..")).to_have_attribute("data-theme", theme)
                bounds = image.bounding_box()
                card = self.page.locator(".nx-cosmetic-profile").bounding_box()
                self.assertGreaterEqual(bounds["height"], card["height"] - 3)
                self.assertGreaterEqual(bounds["width"], card["width"] - 3)
                # Sample the compositor after the CSS entrance fade has finished.
                self.page.wait_for_function("""() => {
                    const layer = document.querySelector('.nx-full-profile-effect');
                    return layer && layer.getAnimations()[0]?.currentTime >= 1250;
                }""")
                first = image.screenshot()
                self.page.wait_for_function("""() =>
                    document.querySelector('.nx-full-profile-effect')
                        ?.getAnimations()[0]?.currentTime >= 1950""")
                self.assertNotEqual(first, image.screenshot())
        self.assertEqual(self.errors, [])

    def test_compact_animations_suspend_when_tab_is_hidden(self):
        self.load()
        self.page.emulate_media(reduced_motion="no-preference")
        self.page.evaluate("""() => {
            const container = document.createElement('div');
            container.id = 'motion-fixture';
            container.style.cssText = 'position:fixed;top:0;left:0;display:grid;grid-template-columns:repeat(6,64px);z-index:99999';
            for (let i = 0; i < 24; i++) {
                const avatar = document.createElement('div');
                avatar.className = 'avatar';
                avatar.style.cssText = 'position:relative;width:44px;height:44px';
                nxWearPaint(avatar, 'avatar', {frame:'snow_bloom'});
                container.append(avatar);
            }
            document.body.append(container);
        }""")
        active = self.page.locator('#motion-fixture img[src$="-compact.webp"]')
        self.page.wait_for_function(
            """() => document.querySelectorAll('#motion-fixture img[src$="-compact.webp"]').length
                === (navigator.connection?.saveData || navigator.deviceMemory <= 4 ? 3 : 8)"""
        )
        self.page.evaluate("""() => {
            Object.defineProperty(document, 'hidden', {value:true, configurable:true});
            document.dispatchEvent(new Event('visibilitychange'));
        }""")
        expect(active).to_have_count(0)
        expect(self.page.locator('#motion-fixture img[src$="-compact-still.webp"]')).to_have_count(24)
        self.page.evaluate("""() => {
            delete document.hidden;
            document.dispatchEvent(new Event('visibilitychange'));
        }""")
        self.page.wait_for_function(
            """() => document.querySelectorAll('#motion-fixture img[src$="-compact.webp"]').length > 0"""
        )
        self.assertEqual(self.errors, [])

    @unittest.skipUnless(os.environ.get("NEXUS_TEST_TURN_PORT"), "Requires the loopback TCP TURN fixture")
    def test_app_recovers_to_turn_and_sends_audio_both_directions(self):
        port = int(os.environ["NEXUS_TEST_TURN_PORT"])
        queues = {"a": [], "b": []}
        offers = []

        def signal(route):
            args = route.request.post_data_json
            sender = args["p_session"]
            payload = args["p_payload"]
            if payload["type"] == "offer":
                offers.append(payload)
            relay_round = bool(offers) and payload.get("round") != offers[0]["round"]
            # Simulate networks that cannot exchange host or server-reflexive traffic.
            if relay_round or payload["type"] != "ice":
                if not relay_round and "sdp" in payload:
                    payload = {**payload, "sdp": re.sub(r"(?m)^a=candidate:.*\n", "", payload["sdp"])}
                queues[args["p_peer"]].append({"sender": sender, "payload": payload})
            route.fulfill(json={})

        def poll(route):
            session = route.request.post_data_json["p_session"]
            other = "b" if session == "a" else "a"
            pending, queues[session] = queues[session], []
            route.fulfill(json={
                "peers": [{"id": other, "user_id": "fixture-" + other, "username": "Fixture " + other}],
                "signals": pending,
            })

        pages = []
        for session in ("a", "b"):
            context = self.browser.new_context(service_workers="block")
            self.addCleanup(context.close)
            context.route("**/*", self.serve)
            context.route("**/relay-test/nx_voice_signal", signal)
            context.route("**/relay-test/nx_voice_poll_media", poll)
            page = context.new_page()
            page.on("pageerror", lambda error: self.errors.append(str(error)))
            page.goto(ORIGIN)
            page.wait_for_function("nxReleaseNotesReady")
            page.evaluate((ROOT / "tests/voice-relay-loopback.js").read_text(), {"id": session, "port": port})
            pages.append(page)
        initiator = pages[0]
        initiator.wait_for_function("""() => {
            const peer = relayFixture.peers.get('b');
            return peer?.remoteRound && peer.pc.signalingState === 'stable';
        }""")
        initiator.evaluate("""() => {
            const peer = relayFixture.peers.get('b');
            peer.unhealthySince = peer.lastOffer = Date.now() - 16000;
        }""")
        for page in pages:
            page.evaluate("""() => {
                const check = setInterval(async () => {
                    const peer = [...relayFixture.peers.values()][0];
                    if (!peer?.relayOnly || peer.pc.connectionState !== 'connected') return;
                    const reports = await peer.pc.getStats();
                    const stats = [...reports.values()];
                    const pair = reports.get(stats.find(row => row.type === 'transport')?.selectedCandidatePairId);
                    relayFixture.audioVerified = reports.get(pair?.localCandidateId)?.candidateType === 'relay' &&
                        reports.get(pair?.remoteCandidateId)?.candidateType === 'relay' &&
                        stats.some(row => row.type === 'inbound-rtp' && row.kind === 'audio' &&
                            row.packetsReceived > 30 && row.totalAudioEnergy > 0);
                    if (relayFixture.audioVerified) clearInterval(check);
                }, 125);
            }""")
            page.wait_for_function("relayFixture.audioVerified === true", timeout=20000)
        self.assertEqual([offer["relay"] for offer in offers[:2]], [False, True])
        self.assertNotEqual(offers[0]["round"], offers[1]["round"])
        initiator.evaluate("""async () => {
            const v = relayFixture;
            const screenAudio = v.audioCtx.createMediaStreamDestination();
            const screenTone = v.audioCtx.createOscillator();
            screenTone.frequency.value = 997;
            screenTone.connect(screenAudio);
            screenTone.start();
            window.confirm = () => true;
            navigator.mediaDevices.getDisplayMedia = async () => new MediaStream([
                window.relayFixtureVideo('blue'), ...screenAudio.stream.getAudioTracks()
            ]);
            navigator.mediaDevices.getUserMedia = async () => new MediaStream([window.relayFixtureVideo('red')]);
            await nxSetVideo(v, 'screen', true);
            await nxSetVideo(v, 'camera');
            if (!v.screenAudio || !v.mixTrack) throw Error('Screen audio mixer did not start');
        }""")
        receiver = pages[1]
        receiver.evaluate("""() => {
            const v = relayFixture, p = v.peers.get('a');
            const analyser = v.audioCtx.createAnalyser();
            analyser.fftSize = 2048;
            const source = v.audioCtx.createMediaStreamSource(p.audio.srcObject);
            source.connect(analyser);
            const bins = new Uint8Array(analyser.frequencyBinCount);
            const sample = Math.round(997 * analyser.fftSize / v.audioCtx.sampleRate);
            const check = setInterval(async () => {
                const reports = await p.pc.getStats();
                analyser.getByteFrequencyData(bins);
                v.captureVerified = [...reports.values()].filter(row =>
                    row.type === 'inbound-rtp' && row.kind === 'video' && row.framesDecoded > 5
                ).length === 2 && bins[sample] > 100;
                if (v.captureVerified) { clearInterval(check); source.disconnect(); }
            }, 125);
        }""")
        receiver.wait_for_function("relayFixture.captureVerified === true", timeout=20000)
        self.assertEqual(self.errors, [])

    def test_local_webrtc_delivery(self):
        self.load()
        # A loopback TURN/TCP fixture also supports browsers managed to disable direct UDP.
        port = int(os.environ["NEXUS_TEST_TURN_PORT"]) if "NEXUS_TEST_TURN_PORT" in os.environ else None
        result = self.page.evaluate((ROOT / "tests/webrtc-loopback.js").read_text(), port)
        self.assertIn("Sending screen 320×180", result["sending"])
        self.assertIn("Receiving screen 320×180", result["receiving"])
        self.assertIn("Mbps", result["receiving"])
        self.assertIn("packet loss", result["receiving"])
        self.assertIn("ms jitter", result["receiving"])
        self.assertEqual(result["preference"], "maintain-resolution")
        self.assertGreater(result["maxBitrate"], 0)
        self.assertEqual(self.errors, [])
