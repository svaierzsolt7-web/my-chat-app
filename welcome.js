/* Capture the browser install event before asynchronous auth initialization. */
'use strict';
let nxWelcomePrompt=null;
const nxStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function nxInstallLabels(){document.querySelectorAll('[data-nx-install]').forEach(b=>{b.textContent=nxStandalone()?'App installed ✓':'Install Nexus ↓';b.disabled=nxStandalone();});}
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();nxWelcomePrompt=event;nxInstallLabels();});
window.addEventListener('appinstalled',()=>{nxWelcomePrompt=null;nxInstallLabels();});
async function nxShowInstall(){
 if(nxWelcomePrompt&&!nxStandalone()){
  const prompt=nxWelcomePrompt;nxWelcomePrompt=null;
  try{await prompt.prompt();const result=await prompt.userChoice;if(result.outcome==='accepted'){nxInstallLabels();return;}}catch{}
 }
 const box=modal(nxStandalone()?'Nexus is installed':'Install Nexus');
 if(nxStandalone()){box.append(el('p','muted','You are already running the installed app.'));return;}
 box.append(el('p','','Install the web app to your device for a dedicated window and a home-screen icon. Nexus needs internet access for messages and calls.'));
 for(const [title,detail] of [['Android · Chrome','Open the browser menu (⋮), then tap Install app or Add to Home screen.'],['iPhone / iPad · Safari','Tap Share, then Add to Home Screen.'],['Windows / macOS / Linux · Chrome or Edge','Use the install icon in the address bar or the browser menu to install this site as an app.'],['macOS · Safari','Choose File → Add to Dock where supported.']]){const section=el('div','nx-install-card');section.append(el('strong','',title),el('p','muted',detail));box.append(section);}
 box.append(el('p','muted','If no install option appears, open Nexus in your regular browser rather than an in-app browser. Native APK, EXE and app-store versions are not available yet.'));
}
document.querySelectorAll('[data-nx-install]').forEach(b=>b.addEventListener('click',()=>nxShowInstall()));
nxInstallLabels();
