/* Local tournament planner. Results are manually entered, not verified game stats. */
'use strict';
function nxBracketSeed(names){
 if(!Array.isArray(names)||names.length<2||names.length>32||names.some(x=>typeof x!=='string'||!x.trim()||x.length>40)||new Set(names.map(x=>x.trim().toLowerCase())).size!==names.length)throw Error('Enter 2–32 unique player or team names, up to 40 characters each.');
 const n=2**Math.ceil(Math.log2(names.length)),byes=n-names.length;
 // Pair early seeds with byes, then pair remaining entrants from either end.
 const pool=names.map(x=>x.trim()),first=[];
 for(let i=0;i<byes;i++)first.push({a:pool.shift(),b:null,winner:null});
 while(pool.length)first.push({a:pool.shift(),b:pool.pop(),winner:null});
 const rounds=[first];while(rounds.at(-1).length>1)rounds.push(Array.from({length:rounds.at(-1).length/2},()=>({a:null,b:null,winner:null})));
 return nxBracketRebuild(rounds);
}
function nxBracketRebuild(rounds){
 const next=rounds.map(r=>r.map(m=>({...m})));
 for(let i=0;i<next.length;i++)for(let j=0;j<next[i].length;j++){
  const m=next[i][j],prior=i?next[i-1]:null;
  if(prior){const a=prior[j*2].winner,b=prior[j*2+1].winner;if(m.a!==a||m.b!==b)m.winner=null;m.a=a;m.b=b;}
  if(i===0&&m.a&&!m.b)m.winner=m.a;
  else if(!m.a||!m.b||![m.a,m.b].includes(m.winner))m.winner=null;
 }
 return next;
}
function nxBracketChoose(rounds,round,match,winner){
 const next=rounds.map(r=>r.map(m=>({...m}))),m=next[round]?.[match];
 if(!m?.a||!m?.b||![m.a,m.b].includes(winner))throw Error('Select a valid player for this match.');
 m.winner=winner;return nxBracketRebuild(next);
}
/* Save only explicitly requested drafts; replay results through validated bracket helpers. */
function nxBracketSnapshot(names,rounds){
 const checked=nxBracketSeed(names);
 if(!Array.isArray(rounds)||rounds.length!==checked.length)throw Error('Invalid bracket.');
 return {version:1,names:names.map(n=>n.trim()),winners:rounds.map(r=>r.map(m=>m.winner||null))};
}
function nxBracketRestore(value){
 if(typeof value==='string'){if(value.length>16000)throw Error('Saved bracket is too large.');value=JSON.parse(value);}
 if(!value||value.version!==1||!Array.isArray(value.winners))throw Error('Unsupported bracket.');
 let rounds=nxBracketSeed(value.names);
 if(value.winners.length!==rounds.length)throw Error('Invalid bracket rounds.');
 for(let i=0;i<rounds.length;i++){
  const row=value.winners[i];
  if(!Array.isArray(row)||row.length!==rounds[i].length)throw Error('Invalid bracket matches.');
  for(let j=0;j<row.length;j++){
   const w=row[j],m=rounds[i][j];
   if(w===null){if(m.winner)throw Error('Invalid bye result.');continue;}
   if(typeof w!=='string')throw Error('Invalid winner.');
   if(i===0&&m.a&&!m.b){if(w!==m.a)throw Error('Invalid bye result.');continue;}
   rounds=nxBracketChoose(rounds,i,j,w);
  }
 }
 return {names:value.names.map(n=>n.trim()),rounds};
}
function nxTournamentPlanner(){
 const ctx=nxHubPanel('Tournament planner');if(!ctx)return;const {uid,root,valid}=ctx;
 let rounds=null,names=[];
 const key='nx.tournament.draft.v1:'+uid;
 root.append(el('p','muted','Create a single-elimination bracket and enter winners manually. Save a private draft on this browser or copy the result to share. No game accounts or results are connected.'));
 const input=el('textarea');input.rows=6;input.maxLength=1320;input.placeholder='One player or team per line';input.setAttribute('aria-label','Tournament entrants');root.append(input);
 const status=el('p','muted','');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const board=el('div','nx-bracket');
 action(root,'Create bracket',()=>{if(!valid())return;if(rounds&&!confirm('Replace the current bracket?'))return;const next=input.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);const seeded=nxBracketSeed(next);names=next;rounds=seeded;render();status.textContent='New bracket created. Save draft to keep it on this browser.';});
 action(root,'Save draft',()=>{if(!valid()||!rounds)return;try{localStorage.setItem(key,JSON.stringify(nxBracketSnapshot(names,rounds)));status.textContent='Draft saved on this browser for your Nexus account.';}catch(e){status.textContent='Could not save the draft. Browser storage may be unavailable.';}});
 action(root,'Resume draft',()=>{if(!valid())return;if(rounds&&!confirm('Replace the current bracket with your saved draft?'))return;try{const raw=localStorage.getItem(key);if(!raw){status.textContent='No saved draft on this browser.';return;}const restored=nxBracketRestore(raw);names=restored.names;rounds=restored.rounds;input.value=names.join('\n');render();status.textContent='Saved draft restored.';}catch(e){status.textContent='Could not restore this draft. You can clear it and save a new bracket.';}});
 action(root,'Clear saved draft',()=>{if(!valid()||!confirm('Delete the saved draft from this browser? The open bracket will not change.'))return;try{localStorage.removeItem(key);status.textContent='Saved draft deleted.';}catch(e){status.textContent='Could not delete the saved draft.';}});
 action(root,'Copy bracket',async()=>{if(!valid()||!rounds)return;const text=rounds.map((r,i)=>'Round '+(i+1)+'\n'+r.map(m=>(m.a||'TBD')+' vs '+(m.b||(i===0?'BYE':'TBD'))+(m.winner?' → '+m.winner:'')).join('\n')).join('\n\n');await navigator.clipboard.writeText(text);if(valid())status.textContent='Bracket copied.';});
 root.append(status,board);
 function render(){if(!valid())return;board.replaceChildren();for(const [i,r] of rounds.entries()){const col=el('section','nx-bracket-round');col.append(el('h3','','Round '+(i+1)));for(const [j,m] of r.entries()){const card=el('div','nx-hub-card');for(const n of [m.a,m.b]){const b=btn(n||(i===0?'BYE':'Awaiting result'),()=>{if(valid()){rounds=nxBracketChoose(rounds,i,j,n);render();status.textContent='Result updated. Save draft to keep your changes.';}},m.winner===n&&n?'primary':'ghost');b.disabled=!m.a||!m.b;b.setAttribute('aria-pressed',String(!!n&&m.winner===n));card.append(b);}col.append(card);}board.append(col);}const champion=rounds.at(-1)[0].winner;if(champion)board.prepend(el('h2','','Winner: '+champion));}
}
