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

// Optional interactive onboarding, scoped to an account on this browser.
// No tutorial action sends messages, creates servers, or changes settings.
const nxTutorialSeenHere=new Set();
let nxTutorialTimer=0;
const nxTutorialSteps=[
 {title:'Friends and direct messages',body:'Open DMs to find your friends, add new friends or continue a conversation.',target:'homeBtn',label:'Open DMs'},
 {title:'Your communities',body:'Discover public servers, join with an invitation, or create your own. Joining is always your choice.',target:'discoverBtn',label:'Discover servers'},
 {title:'Voice and screen sharing',body:'Open a voice channel or a conversation to find call controls. Microphone, camera and screen sharing only start when you choose them.',target:null},
 {title:'Make Nexus yours',body:'Open Settings for appearance, accessibility, privacy, account security and device controls.',target:'settingsBtn',label:'Open Settings'}
];
function nxTutorialSeen(uid){
 if(nxTutorialSeenHere.has(uid))return true;
 try{return localStorage.getItem('nexus.tutorial.v1:'+uid)==='done';}catch{return false;}
}
function nxTutorialMark(uid){
 nxTutorialSeenHere.add(uid);
 try{localStorage.setItem('nexus.tutorial.v1:'+uid,'done');}catch{}
}
function nxOpenTutorial(){
 if(!user?.id||$('app').hidden)return;
 const uid=user.id,token=epoch;
 nxTutorialMark(uid);
 clearTimeout(nxTutorialTimer);
 let step=-1;
 function valid(){return user?.id===uid&&epoch===token&&!$('app').hidden;}
 function openTarget(id){
  if(!valid())return;
  const target=$(id);
  if(target&&!target.disabled&&!target.hidden){$('dialog').close();target.click();}
 }
 function render(){
  if(!valid())return;
  const item=nxTutorialSteps[step];
  const d=modal(item?item.title:'Welcome to Nexus');
  const body=el('section','nx-tutorial-content');
  body.append(el('p','muted',item?'Step '+(step+1)+' of '+nxTutorialSteps.length:'Optional introduction'));
  body.append(el('p','',item?item.body:'Would you like a quick interactive tour of Nexus? You can skip it and reopen it later in Settings → Advanced → Getting started.'));
  if(item?.target)body.append(btn(item.label,()=>openTarget(item.target),'ghost'));
  const controls=el('div','nx-tutorial-actions');
  if(step>=0)controls.append(btn('Back',()=>{step--;render();},'ghost'));
  controls.append(btn(step<0?'No, thanks':'Exit tour',()=>{$('dialog').close();},'ghost'));
  controls.append(btn(step===nxTutorialSteps.length-1?'Finish':step<0?'Start tutorial':'Next',()=>{
   if(!valid())return;
   if(step===nxTutorialSteps.length-1){$('dialog').close();return;}
   step++;render();
  },'primary'));
  body.append(controls);d.append(body);
  controls.lastElementChild?.focus();
 }
 render();
}
function nxOfferTutorial(){
 clearTimeout(nxTutorialTimer);
 if(!user?.id)return;
 const uid=user.id,token=epoch;
 if(nxTutorialSeen(uid))return;
 // Don't interrupt an invitation, release notes, typing, a call or another dialog.
 const deadline=Date.now()+60000;
 function attempt(){
  if(user?.id!==uid||epoch!==token||$('app').hidden||nxTutorialSeen(uid)||Date.now()>deadline)return;
  const dialogOpen=!!document.querySelector('dialog[open]');
  if(dialogOpen||document.hidden||voice||voiceStarting||busy||$('message')?.value.trim()||document.activeElement?.matches('input,textarea,[contenteditable=true]')){
   nxTutorialTimer=setTimeout(attempt,1500);return;
  }
  nxOpenTutorial();
 }
 nxTutorialTimer=setTimeout(attempt,1800);
}
