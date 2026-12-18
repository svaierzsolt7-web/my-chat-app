"""Cross-engine acceptance checks; every request is intercepted, no production accounts."""
import json
import os
import time
import unittest
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright
from test_browser import CLIENT, VERSION, ROOT

ENGINE = os.getenv("NEXUS_BROWSER", "chromium")
ART = Path(os.getenv("NEXUS_AUDIT_ARTIFACTS", "audit-artifacts")) / ENGINE

class NexusAcceptance(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = sync_playwright().start()
        cls.addClassCleanup(cls.pw.stop)
        cls.browser = getattr(cls.pw, ENGINE).launch()
        cls.addClassCleanup(cls.browser.close)
        ART.mkdir(parents=True, exist_ok=True)

    def setUp(self):
        self.requests = []
        self.errors = []
        self.unexpected = []
        self.auth_requests = []
        self.verify_status = 429
        self.recovery_status = 200
        self.update_status = 200
        self.logout_status = 200
        self.records = []

    def context(self, width=1280, height=800, touch=False):
        ctx = self.browser.new_context(viewport={"width": width, "height": height},
                                       has_touch=touch, service_workers="block")
        self.addCleanup(ctx.close)
        ctx.add_init_script("localStorage.setItem('nx-release-notes-seen-v1', " + json.dumps(VERSION["version"]) + ")")
        ctx.route("**/*", self.serve)
        page = ctx.new_page()
        page.set_default_timeout(10000)
        page.on("pageerror", lambda e: self.errors.append(str(e)))
        return page

    def serve(self, route):
        request = route.request
        url = urlparse(request.url)
        self.requests.append({"host": url.hostname, "path": url.path, "method": request.method})
        if url.hostname == "cdn.jsdelivr.net":
            return route.fulfill(content_type="text/javascript", body=CLIENT)
        if url.hostname and url.hostname.endswith(".supabase.co") and url.path.startswith("/auth/v1/"):
            headers = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
                       "Access-Control-Allow-Headers": "apikey,authorization,content-type"}
            if request.method == "OPTIONS":
                return route.fulfill(status=204, headers=headers)
            self.auth_requests.append((request.method, url.path, request.post_data_json if request.post_data else None))
            if url.path.endswith("/recover"):
                return route.fulfill(status=self.recovery_status, json={}, headers=headers)
            if url.path.endswith("/verify"):
                data = request.post_data_json
                if data.get("type") == "email":
                    if self.verify_status == 429:
                        return route.fulfill(status=429, body="<html>Temporarily limited</html>", content_type="text/html", headers=headers)
                    return route.fulfill(status=self.verify_status, json={"user":{"id":"fixture","email_confirmed_at":"2026-12-11"}}, headers=headers)
                return route.fulfill(json={"access_token":"fixture-token","user":{"id":"fixture"}}, headers=headers)
            if url.path.endswith("/user"):
                return route.fulfill(status=self.update_status if request.method == "PUT" else 200,
                                     json={"id":"fixture"}, headers=headers)
            if url.path.endswith("/logout"):
                return route.fulfill(status=self.logout_status, json={}, headers=headers)
        if url.hostname == "nexus.test":
            if url.path.startswith("/fixture/"):
                return route.fulfill(json={"data":[]})
            target = (ROOT / (url.path.strip("/") or "index.html")).resolve()
            if target.is_relative_to(ROOT) and target.is_file():
                return route.fulfill(path=target)
        self.unexpected.append(request.url)
        return route.abort()

    def capture(self, page, name):
        page.screenshot(path=str(ART / (name + ".png")), full_page=True, animations="disabled")
        result = page.evaluate("""() => ({
          title: document.title, viewport:[innerWidth,innerHeight],
          docWidth:document.documentElement.scrollWidth,
          controls:[...document.querySelectorAll('button,input,select,textarea,a[href],summary,[role=button]')]
           .filter(n=>n.getClientRects().length && getComputedStyle(n).visibility!=='hidden')
           .map(n=>({tag:n.tagName,id:n.id||null,name:n.getAttribute('aria-label')||n.labels?.[0]?.textContent.trim()||n.textContent.trim().slice(0,160)||n.title||null,disabled:!!n.disabled}))
        })""")
        (ART / (name + ".json")).write_text(json.dumps(result, indent=2))
        return result

    def test_responsive_navigation(self):
        for name,w,h,touch in [("desktop",1440,900,False),("tablet",768,1024,True),
                               ("android",393,851,True),("iphone",390,844,True),("narrow",320,720,True)]:
            with self.subTest(device=name):
                page=self.context(w,h,touch)
                page.goto("https://nexus.test/")
                page.wait_for_function("nxReleaseNotesReady")
                expect(page.locator("#auth")).to_be_visible()
                login=self.capture(page,name+"-login")
                self.assertLessEqual(login["docWidth"],w+2)
                page.locator("#password").fill("fixture-password")
                page.get_by_role("button",name="Show password").click()
                expect(page.locator("#password")).to_have_attribute("type","text")
                page.get_by_role("button",name="Register",exact=True).click()
                expect(page.locator("#username")).to_be_visible()
                expect(page.locator("#password")).to_have_attribute("type","password")
                page.evaluate("""() => {user={id:'fixture'}; $('auth').hidden=true; $('app').hidden=false;
                    servers=[{id:'ocean',name:'Ocean Artists',is_public:true,description:'Paint together'},
                    {id:'private',name:'Private Artists',is_public:false}]; memberships=[{server_id:'ocean',role:'member'}];}""")
                opener=page.locator("#sidebarBtn")
                if opener.is_visible():
                    if touch: opener.tap()
                    else: opener.click()
                    expect(opener).to_have_attribute("aria-expanded","true")
                    page.keyboard.press("Escape")
                    expect(opener).to_have_attribute("aria-expanded","false")
                    opener.click()
                page.get_by_role("button",name="Discover servers").click()
                search=page.get_by_role("searchbox",name="Search public servers")
                search.fill("paint ocean")
                expect(page.get_by_role("heading",name="Ocean Artists")).to_be_visible()
                expect(page.get_by_role("heading",name="Private Artists")).to_have_count(0)
                discovery=self.capture(page,name+"-discovery")
                self.assertLessEqual(discovery["docWidth"],w+2)
                page.evaluate("$('accountBtn').click()")
                page.get_by_label("Search settings",exact=True).fill("appearance accessibility")
                page.get_by_role("button",name="Accessibility",exact=True).click()
                switch=page.get_by_role("switch",name="Reduce motion")
                switch.check()
                expect(switch).to_be_checked()
                self.assertEqual(page.evaluate("document.documentElement.dataset.reduceMotion"),"true")
                self.capture(page,name+"-accessibility")
                page.close()
        self.assertEqual(self.errors,[])
        self.assertEqual(self.unexpected,[])

    def test_dynamic_form_label_focus(self):
        page=self.context(390,844,True)
        page.goto("https://nexus.test/")
        page.wait_for_function("nxReleaseNotesReady")
        page.evaluate("user={id:'fixture'}; $('auth').hidden=true; $('app').hidden=false; openCreate()")
        name=page.get_by_role("textbox",name="Server name")
        page.locator("#dialogBody label").filter(has_text="Server name").click()
        self.capture(page,"dynamic-form-label")
        expect(name).to_be_focused()
        page.keyboard.type("Fixture community")
        expect(name).to_have_value("Fixture community")
        self.assertEqual(self.errors,[])

    def test_verification_failure_then_success(self):
        page=self.context(390,844,True)
        page.goto("https://nexus.test/verify.html")
        page.locator("#codeEmail").fill("fixture@example.invalid")
        page.locator("#emailCode").fill("123456")
        page.get_by_role("button",name="Verify with code").click()
        expect(page.locator("#heading")).to_have_text("Could not verify email")
        self.capture(page,"verification-limited")
        expect(page.locator("#detail")).to_contain_text("Too many attempts")
        expect(page.get_by_role("button",name="Verify with code")).to_be_enabled()
        self.verify_status=200
        page.get_by_role("button",name="Verify with code").click()
        expect(page.locator("#heading")).to_have_text("Email verified!")
        page.wait_for_url("**/index.html")
        self.assertEqual(len(self.auth_requests),2)
        self.assertEqual(self.errors,[])

    def test_recovery_password_validation_and_session_revocation(self):
        page=self.context(390,844,True)
        page.goto("https://nexus.test/recover.html")
        page.locator("#requestRecoveryEmail").fill("fixture@example.invalid")
        page.get_by_role("button",name="Send reset code").click()
        expect(page.locator("#status")).to_contain_text("reset code has been requested")
        page.get_by_role("button",name="Send reset code").click()
        expect(page.locator("#status")).to_contain_text("60 seconds")
        page.locator("#recoveryOtp").fill("123456")
        page.get_by_role("button",name="Continue with code").click()
        expect(page.locator("#reset")).to_be_visible()
        page.locator("#password").fill("fixture-password-1")
        page.locator("#again").fill("fixture-password-2")
        page.get_by_role("button",name="Save new password").click()
        expect(page.locator("#status")).to_contain_text("both passwords match")
        self.assertFalse(any(m=="PUT" for m,p,b in self.auth_requests))
        page.locator("#again").fill("fixture-password-1")
        self.logout_status=503
        page.get_by_role("button",name="Save new password").click()
        expect(page.locator("#status")).to_contain_text("signing out other sessions could not be confirmed")
        expect(page.locator("#reset")).to_be_hidden()
        self.assertEqual([m for m,p,b in self.auth_requests],["POST","POST","GET","PUT","POST"])
        self.capture(page,"recovery-revocation-warning")
        self.assertEqual(self.errors,[])

    def test_update_preserves_pending_inbox(self):
        page=self.context()
        page.goto("https://nexus.test/?inbox=1&invite=fixture-invite&unrelated=discard")
        page.wait_for_function("nxReleaseNotesReady")
        page.evaluate("""() => {
           nxPendingVersion={build:NX_BUILD+1,version:'99.0.0'};
           sessionStorage.removeItem('nx-update-at');
           nxCanUpdate=()=>true;
           nxApplyUpdate(true);
        }""")
        page.wait_for_url("**/index.html?*")
        self.assertEqual(page.evaluate("new URLSearchParams(location.search).get('inbox')"),"1")
        self.assertEqual(page.evaluate("new URLSearchParams(location.search).get('invite')"),"fixture-invite")
        self.assertIsNone(page.evaluate("new URLSearchParams(location.search).get('unrelated')"))
        self.assertEqual(self.errors,[])

    def test_inline_verification_rate_limit_and_retry(self):
        page=self.context(390,844,True)
        page.goto("https://nexus.test/")
        page.wait_for_function("nxReleaseNotesReady")
        page.locator("#email").fill("fixture@example.invalid")
        page.locator("#verifyHelp").click()
        page.locator("#nxVerifyOtp").fill("123456")
        page.locator("#nxVerifySubmit").click()
        expect(page.locator("#verifyStatus")).to_contain_text("Too many attempts")
        self.verify_status=200
        page.locator("#nxVerifySubmit").click()
        expect(page.locator("#nxVerifiedNotice")).to_be_visible()
        expect(page.locator("#verifyWaiting")).to_be_hidden()
        expect(page.locator("#email")).to_have_value("fixture@example.invalid")
        expect(page.locator("#password")).to_have_value("")
        self.capture(page,"inline-verification-success")
        self.assertEqual(len(self.auth_requests),2)
        self.assertEqual(self.errors,[])

    def test_server_create_rejection_retry_and_stale_result(self):
        page=self.context()
        page.goto("https://nexus.test/")
        page.wait_for_function("nxReleaseNotesReady")
        page.evaluate("""() => {
          user={id:'fixture'}; $('auth').hidden=true; $('app').hidden=false;
          window.auditCreates=[]; window.auditOpened=[]; window.auditCreateMode='reject';
          rpc=async (name,args)=>{if(name!=='nx_create_server')return [];
            auditCreates.push(args);
            if(auditCreateMode==='reject')throw Error('Fixture creation rejected');
            if(auditCreateMode==='wait')return new Promise((resolve,reject)=>{window.auditResolve=resolve;window.auditReject=reject;});
            return 'fixture-server';
          };
          refresh=async()=>{}; openServer=async id=>auditOpened.push(id);
        }""")
        page.locator("#createBtn").click()
        page.get_by_label("Server name").fill("Fixture community")
        page.get_by_label("Description",exact=True).fill("Disposable")
        page.get_by_label("Public server — anyone can find and join").uncheck()
        submit=page.locator("#dialogBody").get_by_role("button",name="Create server",exact=True)
        submit.click()
        expect(page.locator("#dialogError")).to_have_text("Fixture creation rejected")
        expect(submit).to_be_enabled()
        page.evaluate("auditCreateMode='success'")
        submit.click()
        expect(page.locator("#dialog")).to_be_hidden()
        self.assertEqual(page.evaluate("auditCreates[1]"),{"p_name":"Fixture community","p_description":"Disposable","p_public":False})
        self.assertEqual(page.evaluate("auditOpened"),["fixture-server"])
        for outcome in ["resolve","reject"]:
            page.evaluate("auditCreateMode='wait'; window.auditResolve=null; window.auditReject=null;")
            page.locator("#createBtn").click()
            page.get_by_label("Server name").fill("Stale fixture")
            submit.click()
            page.wait_for_function("typeof auditResolve==='function'")
            page.locator("#closeDialog").click()
            page.locator("#joinBtn").click()
            expect(page.locator("#dialogTitle")).to_have_text("Join a server")
            if outcome=="resolve":
                page.evaluate("auditResolve('late-server')")
            else:
                page.evaluate("auditReject(Error('Late fixture rejection'))")
            page.evaluate("new Promise(resolve=>setTimeout(resolve,0))")
            expect(page.locator("#dialogTitle")).to_have_text("Join a server")
            expect(page.locator("#dialog")).to_be_visible()
            expect(page.locator("#dialogError")).to_have_text("")
            self.assertEqual(page.evaluate("auditOpened"),["fixture-server"])
            page.locator("#closeDialog").click()
        self.capture(page,"create-retry-and-stale-result")
        self.assertEqual(self.errors,[])

    def test_update_timer_lifecycle(self):
        page=self.context()
        page.add_init_script("""(() => {
          const start=window.setInterval.bind(window),stop=window.clearInterval.bind(window);
          window.auditUpdateTimers=new Set();window.auditUpdateTicks=0;
          window.setInterval=(fn,delay,...args)=>{
            if(typeof fn==='function'&&fn.name==='nxRenderUpdate'){
              const id=start(()=>{auditUpdateTicks++;fn(...args);},delay);
              auditUpdateTimers.add(id);return id;
            }
            return start(fn,delay,...args);
          };
          window.clearInterval=id=>{auditUpdateTimers.delete(id);return stop(id);};
        })();""")
        page.goto("https://nexus.test/")
        page.wait_for_function("nxReleaseNotesReady && !nxVersionBusy")
        page.wait_for_timeout(1100)
        idle=page.evaluate("({timers:auditUpdateTimers.size,ticks:auditUpdateTicks})")
        self.assertEqual(idle,{"timers":0,"ticks":0})
        page.evaluate("""async () => {
          nxCanUpdate=()=>false;
          timedFetch=async()=>({ok:true,json:async()=>({version:'99.0.0',build:NX_BUILD+1})});
          await nxCheckUpdate();await nxCheckUpdate();
        }""")
        expect(page.locator("#nxUpdateNotice")).to_be_visible()
        page.wait_for_function("auditUpdateTicks>=2")
        self.assertEqual(page.evaluate("auditUpdateTimers.size"),1)
        page.evaluate("""async () => {
          timedFetch=async()=>({ok:true,json:async()=>({version:NX_VERSION,build:NX_BUILD})});
          await nxCheckUpdate();
        }""")
        expect(page.locator("#nxUpdateNotice")).to_be_hidden()
        self.assertEqual(page.evaluate("auditUpdateTimers.size"),0)
        print("UPDATE TIMER: idle="+json.dumps(idle)+", one timer while pending, zero after withdrawal")
        self.assertEqual(self.errors,[])


    def test_mobile_settings_categories_select_actual_content(self):
        for width in (320,390,720,1024):
            with self.subTest(width=width):
                page=self.context(width,844,True)
                page.goto("https://nexus.test/")
                page.wait_for_function("nxReleaseNotesReady")
                page.evaluate("user={id:'fixture'}; $('auth').hidden=true; $('app').hidden=false; $('accountBtn').click()")
                nav=page.locator(".nx-settings-category-list")
                content=page.locator(".nx-settings-content")
                for category, item in [("Notifications & chat","Notifications"),("Appearance","Accessibility"),("Voice & video","Call & streaming"),("Advanced","About Nexus"),("Privacy & safety","Device privacy"),("Account","My account")]:
                    nav.get_by_role("button",name=category,exact=True).click()
                    self.capture(page,"settings-"+str(width)+"-"+category.replace(" ","-").replace("&","and"))
                    expect(content.get_by_role("button",name=item,exact=True)).to_be_visible()
                    expect(content.get_by_role("button",name="My account" if category!="Account" else "Notifications",exact=True)).to_have_count(0)
                    expect(nav.get_by_role("button",name=category,exact=True)).to_have_attribute("aria-current","page")
                nav.get_by_role("button",name="Appearance",exact=True).click()
                content.get_by_role("button",name="Accessibility",exact=True).click()
                expect(page.get_by_role("switch",name="Reduce motion")).to_be_visible()
                page.locator("#nxSettingsBack").click()
                expect(content.get_by_role("button",name="Accessibility",exact=True)).to_be_visible()
                page.get_by_label("Search settings",exact=True).fill("message drafts")
                expect(content.get_by_role("button",name="Message drafts",exact=True)).to_be_visible()
                page.get_by_label("Search settings",exact=True).fill("")
                expect(content.get_by_role("button",name="Accessibility",exact=True)).to_be_visible()
                if width<=720:
                    nav.get_by_role("button",name="All settings",exact=True).click()
                    expect(content.get_by_role("button",name="My account",exact=True)).to_be_visible()
                    expect(content.get_by_role("button",name="Notifications",exact=True)).to_be_visible()
                    expect(nav.get_by_role("button",name="All settings",exact=True)).to_have_attribute("aria-current","page")
                page.close()
        self.assertEqual(self.errors,[])

    def test_media_and_contact_settings_recovery(self):
        for width in (390,1280):
            with self.subTest(width=width):
                page=self.context(width,844,width==390)
                page.goto("https://nexus.test/")
                page.wait_for_function("nxReleaseNotesReady")
                page.evaluate("""() => {
                    user={id:'fixture'}; $('auth').hidden=true; $('app').hidden=false;
                    window.nxFixtureStops=0;
                    window.nxFixtureMediaCalls=[];
                    // Install a stable mediaDevices fixture on navigator itself. Some
                    // WebKit contexts do not preserve overrides on the native object.
                    // Use an explicitly named rejection rather than a native exception
                    // constructor, so this test exercises the same error in every engine.
                    Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{
                        getUserMedia:async opts=>{
                            window.nxFixtureMediaCalls.push(opts.audio?'audio':'video');
                            if(opts.audio)throw Object.assign(new Error('Denied'),{name:'NotAllowedError'});
                            return {getTracks:()=>[{kind:'video',label:'Fixture camera',stop:()=>window.nxFixtureStops++}]};
                        }
                    }});
                    const originalRpc=rpc;
                    let privacy={friend_requests:true,group_invites:true,blocked:[]};
                    rpc=async(name,args)=>{
                        if(name==='nx_privacy_get')return {...privacy};
                        if(name==='nx_privacy_set'){privacy={...privacy,friend_requests:args.p_requests,group_invites:args.p_groups};return true;}
                        return originalRpc(name,args);
                    };
                    $('accountBtn').click();
                }""")
                nav=page.locator(".nx-settings-category-list")
                content=page.locator(".nx-settings-content")
                nav.get_by_role("button",name="Voice & video",exact=True).click()
                content.get_by_role("button",name="Voice & video",exact=True).click()
                status=page.locator("#dialogBody [role=status]")
                page.get_by_role("button",name="Test microphone access").click()
                expect(status).to_contain_text("Microphone permission denied")
                page.get_by_role("button",name="Test camera access").click()
                expect(status).to_contain_text("Camera permission granted: Fixture camera")
                self.assertEqual(page.evaluate("window.nxFixtureStops"),1)
                self.assertEqual(page.evaluate("window.nxFixtureMediaCalls"),["audio","video"])
                page.locator("#nxSettingsBack").click()
                nav.get_by_role("button",name="Privacy & safety",exact=True).click()
                content.get_by_role("button",name="Blocked accounts & contact requests",exact=True).click()
                requests=page.get_by_role("switch",name="Accept new friend requests")
                expect(requests).to_be_checked()
                requests.uncheck()
                page.get_by_role("button",name="Save privacy preferences").click()
                expect(status).to_have_text("Privacy preferences saved.")
                page.locator("#nxSettingsBack").click()
                content.get_by_role("button",name="Blocked accounts & contact requests",exact=True).click()
                expect(requests).not_to_be_checked()
                page.close()
        self.assertEqual(self.errors,[])
        self.assertEqual(self.unexpected,[])

    def test_release_notes_relevant_media_and_plain_language(self):
        page=self.context(390,844,True)
        page.goto("https://nexus.test/")
        page.wait_for_function("nxReleaseNotesReady")
        page.evaluate("nxOpenReleaseNotes(true)")
        entry=page.locator("#nxReleaseList article")
        expect(entry).to_have_count(1)
        # Check the latest card against version.json and the published release map.
        # Keep the prior AI release covered separately in the dated history.
        current = VERSION["version"]
        day, title = page.evaluate("""version => [
            NX_RELEASE_DAYS[version], NX_CHANGELOG.find(row => row[0] === version)?.[1]
        ]""", current)
        self.assertRegex(day, r"^\d{4}-\d{2}-\d{2}$")
        self.assertTrue(title)
        expect(entry).to_have_attribute("data-release-day", day)
        expect(entry.locator(".nx-release-version-media")).to_have_attribute("data-release-version", current)
        expect(entry.get_by_role("heading", name=title, exact=True)).to_be_visible()
        expect(entry.locator(".nx-release-points p")).to_have_count(3)
        expect(entry.locator(".nx-release-overview video")).to_have_count(1)
        expect(entry.locator(".nx-release-version-media")).to_have_count(1)
        expect(entry.locator(".nx-release-version-media video")).to_have_count(0)
        expect(entry.locator('img[src*="aurora_fox"]')).to_have_count(0)
        expect(entry.get_by_text("Choose Aurora Fox",exact=False)).to_have_count(0)
        self.assertEqual(page.locator("#nxReleaseDialog").evaluate("(el)=>getComputedStyle(el).backgroundColor"),"rgb(17, 18, 20)")
        if ENGINE=="chromium":
            overview=entry.locator(".nx-release-overview")
            overview.get_by_role("button",name="Watch overview").click()
            expect(overview.locator("video")).to_be_visible(timeout=20000)
            page.wait_for_function("""() => {
              const v=document.querySelector('.nx-release-overview video');
              return v && v.readyState>=1 && Number.isFinite(v.duration) && v.duration>=15 && v.videoWidth>0;
            }""",timeout=20000)
        self.capture(page,"release-history-daily")
        page.get_by_role("button",name="View all updates").click()
        page.get_by_label("Search update history").fill("V19.1.15")
        expect(entry).to_have_count(1)
        expect(entry).to_have_attribute("data-release-day","2026-12-18")
        expect(entry.get_by_text("Join by server ID and safer messages", exact=True).first).to_be_visible()
        page.get_by_label("Search update history").fill("V19.1.14")
        expect(entry).to_have_count(1)
        expect(entry).to_have_attribute("data-release-day","2026-12-13")
        expect(entry.get_by_role("heading", name="Find and organise saved AI chats", exact=True)).to_be_visible()
        page.get_by_label("Search update history").fill("V19.1.2")
        expect(entry).to_have_count(1)
        expect(entry).to_have_attribute("data-release-day","2026-12-11")
        expect(entry.get_by_role("heading",name="A smoother Nexus experience",exact=True)).to_be_visible()
        expect(entry.locator(".nx-release-points").get_by_text("Settings are easier to browse and search",exact=False)).to_be_visible()
        expect(entry.locator(".nx-release-points p")).to_have_count(5)
        page.get_by_label("Search update history").fill("2026-12-10")
        expect(entry).to_have_count(1)
        expect(entry).to_have_attribute("data-release-day","2026-12-10")
        page.get_by_label("Search update history").fill("")
        self.assertTrue(page.evaluate("""() => {
            const dated=[...document.querySelectorAll('#nxReleaseList article[data-release-day]')];
            const days=dated.map(e=>e.dataset.releaseDay);
            return days.length>1&&new Set(days).size===days.length;
        }"""))
        self.assertTrue(page.evaluate("""() => {
            const sources=[...document.querySelectorAll('#nxReleaseList article img.nx-release-art')].map(i=>i.getAttribute('src'));
            return sources.every(s=>s.startsWith('./')&&!s.startsWith('data:'))&&new Set(sources).size===sources.length;
        }"""))
        self.assertTrue(page.evaluate("""() => {
          const cards=[...document.querySelectorAll('.nx-release-version-media')];
          const rows=nxReleaseEntries();
          const versions=cards.map(c=>c.dataset.releaseVersion);
          const posters=cards.map(c=>c.querySelector('img.nx-release-thumbnail')?.src);
          return cards.length===rows.length && cards.length>=127 &&
            new Set(versions).size===cards.length && new Set(posters).size===cards.length &&
            rows.every(r=>versions.includes(r[0])) &&
            cards.every(c=>!c.querySelector('video') && c.querySelector('details')) && !document.querySelector('.nx-release-overview');
        }"""))
        page.get_by_label("Search update history").fill("V19.1.6")
        fox=page.locator('[data-release-version="19.1.6"]')
        expect(fox.locator('img[src*="aurora_fox"]')).to_have_count(0)
        fox.locator("summary").click()
        expect(fox.locator('img[src*="aurora_fox"]')).to_have_count(1)
        expect(fox.locator('img[src*="aurora_fox"]')).to_have_attribute("loading","lazy")
        expect(page.locator('#nxReleaseList img[src*="aurora_fox"]')).to_have_count(1)
        page.get_by_label("Search update history").fill("")
        self.assertTrue(page.evaluate("""() => nxReleaseFeature('generated:settings','Demo','Fixture only','19.1.3')===null"""))
        self.assertEqual(page.evaluate("""() => {
          const file='assets/profile-motion/aurora_fox-banner.jpg';
          return [false,true].map(current=>nxReleaseFeature(file,'Demo','Fixture only','19.1.6',current).querySelector('img').loading);
        }"""),["lazy","eager"])
        self.assertEqual(page.evaluate("""() => {
          const f=nxReleaseFeature('assets/releases/19.1.3/demo.webm','Demo','Fixture only','19.1.3');
          const v=f.querySelector('video');return [v.controls,v.autoplay,v.preload,v.playsInline];
        }"""),[True,False,"none",True])
        page.get_by_label("Search update history").fill("nothing-matches-this-release")
        expect(page.get_by_text("No updates match your search.",exact=False)).to_be_visible()
        page.get_by_role("button",name="Latest highlights").click()
        expect(entry).to_have_count(1)
        expect(entry).to_have_attribute("data-release-day", day)
        expect(entry.get_by_role("heading", name=title, exact=True)).to_be_visible()
        self.assertEqual(self.errors,[])
