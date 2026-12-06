"""Run with python -m unittest discover -s tests (Playwright and Chromium required)."""
import json
import os
import re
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
            if url.path == "/fixture/rpc/nx_import_commit":
                return route.fulfill(json=self.commit_result)
            if url.path == "/fixture/rpc/nx_cosmetics_get":
                return route.fulfill(json={"data": self.cosmetics})
            if url.path == "/fixture/rpc/nx_badges_get":
                return route.fulfill(json={"data": []})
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
        path = ROOT / (url.path.strip("/") or "index.html")
        if path.is_file() and (path.parent == ROOT or path.parent == ROOT / "assets/profile-motion"):
            return route.fulfill(path=path)
        return route.fulfill(status=404)

    def load(self):
        self.page.goto(ORIGIN)
        self.page.wait_for_function("nxReleaseNotesReady")
        self.assertEqual(self.page.evaluate("[NX_VERSION, NX_BUILD, NX_CHANGELOG[0][0]]"),
                         [VERSION["version"], VERSION["build"], VERSION["version"]])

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
        self.page.locator("#createBtn").click()
        self.page.get_by_role("button", name="Import a Discord server").click()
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
        self.page.get_by_role("button", name="Appearance & accessibility", exact=True).click()
        switch = self.page.get_by_role("switch", name="Reduce motion")
        expect(switch).to_be_visible()
        switch.check()
        self.assertEqual(self.page.evaluate("document.documentElement.dataset.reduceMotion"), "true")
        motion = self.page.get_by_role("switch", name="Animate profile decorations, effects and GIF avatars")
        motion.uncheck()
        self.assertEqual(self.page.evaluate("document.documentElement.dataset.profileMotion"), "false")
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
        intro = preview.locator(".profile-banner > .nx-profile-intro-effect")
        expect(intro).to_have_attribute("data-theme", "ocean_bloom")
        expect(intro.locator(".nx-illustrated-fx")).to_have_count(1)
        expect(intro.locator(".nx-illustrated-fx")).to_have_css("animation-name", "nxArtOcean")
        expect(intro).to_have_css("animation-duration", "4s")
        expect(preview.get_by_text("Here for the art.")).to_be_visible()

        replay = self.page.get_by_role("button", name="Replay effect · 4 seconds")
        intro.evaluate("(layer) => { window.previousIntro = layer; }")
        replay.click()
        self.assertTrue(intro.evaluate("(layer) => layer !== window.previousIntro"))
        expect(intro).to_have_count(0, timeout=5000)

        frame = self.page.get_by_role("button", name="Profile Frame", exact=True)
        frame.click()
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
        expect(actual_profile.locator(".profile-banner > .nx-profile-intro-effect")).to_have_attribute(
            "data-theme", "ocean_bloom"
        )
        expect(actual_profile.get_by_role("button", name="Edit profile")).to_be_visible()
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
        editor.get_by_role("button", name="Preview", exact=True).click()
        preview = editor.locator(".nx-studio-preview")
        expect(preview.get_by_role("heading", name="Winter_Luna")).to_be_visible()
        expect(preview.get_by_text("New winter profile")).to_be_visible()
        expect(preview.locator(".avatar")).to_contain_text("🎮")
        expect(preview.locator(".nx-nameplate-trim")).to_have_attribute("data-theme", "snow_bloom")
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

    def test_animated_collections_and_full_card_effects(self):
        self.page.set_viewport_size({"width": 390, "height": 860})
        self.page.emulate_media(reduced_motion="no-preference")
        self.cosmetics.update(dict.fromkeys(
            ("frame", "nameplate", "profile_frame", "effect"), "snow_bloom"
        ))
        self.load()
        self.page.evaluate("""() => {
            user = {id: 'test-user'};
            me = {id: user.id, username: 'Luna', bio:'Here for the art.'};
            db.from = () => ({update: () => ({eq: async () => ({data:null, error:null})})});
            refresh = async () => {};
            $('auth').hidden = true; $('app').hidden = false;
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
        expect(card.locator(".nx-nameplate-spark")).to_have_count(3)
        expect(card.get_by_text("Here for the art.")).to_be_visible()
        glow = card.locator(".nx-profile-fx-overlay")
        expect(glow).to_have_attribute("data-theme", "snow_bloom")
        expect(glow).to_have_css("pointer-events", "none")
        expect(glow.locator(".nx-art-environment")).to_be_visible()
        editor.get_by_role("button", name="Replay effect").click()
        expect(glow).to_have_count(1)
        expect(glow).to_have_count(0, timeout=5000)

        editor.get_by_role("button", name="Save changes").click()
        expect(editor.get_by_text("Profile saved", exact=True)).to_be_visible()
        self.assertTrue(self.cosmetics["animated_avatar"].startswith("data:image/gif;base64,"))
        self.assertTrue(self.cosmetics["banner"].startswith("data:image/gif;base64,"))
        self.page.emulate_media(reduced_motion="reduce")
        expect(avatar).to_have_count(0)
        expect(banner).to_have_count(0)
        expect(card.locator(".avatar > img")).to_have_attribute("src", re.compile(r"^data:image/jpeg;base64,"))
        editor.get_by_role("button", name="Replay effect").click()
        expect(glow).to_have_count(0)
        self.assertEqual(self.errors, [])

    def test_direct_message_header_shows_compact_cosmetics(self):
        self.cosmetics.update({"frame": "snow_bloom", "nameplate": "snow_bloom"})
        self.load()
        self.page.evaluate("""() => {
            user = {id:'test-user'};
            friends = [{id:'test-dm', requester:user.id, recipient:'friend', state:'accepted'}];
            friendProfiles = new Map([['friend',{id:'friend', username:'Luna'}]]);
            $('auth').hidden=true; $('app').hidden=false;
            view='dm'; dmId='test-dm'; $('title').textContent='@ Luna';
            drawSidebar();
        }""")
        heading = self.page.locator("#title")
        expect(heading).to_have_class("nx-dm-nameplate")
        expect(heading).to_have_text("@ Luna")
        dm_avatar = self.page.get_by_role("button", name="Open profile of Luna")
        expect(dm_avatar.locator(".nx-premium-frame")).to_have_attribute("data-theme", "snow_bloom")
        self.page.evaluate("view='home'; dmId=null; drawSidebar()")
        expect(heading).not_to_have_class("nx-dm-nameplate")
        expect(dm_avatar).to_be_hidden()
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
        self.assertGreater(long["width"], short["width"])
        self.assertGreater(long["height"], short["height"])
        expect(preview.locator(".nx-profile-bio")).to_have_text(long_bio)
        self.assertTrue(preview.evaluate("""card => {
            const content = card.querySelector('.profile-content');
            const art = card.querySelector('.avatar .nx-illustrated-layer').getBoundingClientRect();
            const plate = card.querySelector('.nx-profile-nameplate').getBoundingClientRect();
            const name = card.querySelector('bdi');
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
        expect(self.page.get_by_role("heading", name="What’s new in Nexus")).to_be_visible()
        expect(self.page.locator("#nxReleaseList img").first).to_be_visible()
        self.page.get_by_role("button", name="View all updates").click()
        expect(self.page.get_by_role("heading", name="Update history")).to_be_visible()
        self.page.get_by_label("Search update history").fill("V15.3")
        expect(self.page.locator("#nxReleaseList article")).to_have_count(1)
        expect(self.page.get_by_role("heading", name="Make Nexus yours")).to_be_visible()
        self.page.get_by_role("button", name="Latest highlights").click()
        expect(self.page.get_by_role("heading", name="What’s new in Nexus")).to_be_visible()
        self.page.get_by_role("button", name="Got it").click()
        self.assertEqual(self.errors, [])

    def test_import_selection_and_retry(self):
        self.page.set_viewport_size({"width": 390, "height": 844})
        preview = self.open_importer()
        importer, = [url for url in self.loaded if url.path == "/discord-import.js"]
        self.assertEqual(parse_qs(importer.query)["v"], [VERSION["version"]])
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
