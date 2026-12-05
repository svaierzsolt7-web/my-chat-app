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
function nxTournamentPlanner(){
 const ctx=nxHubPanel('Tournament planner');if(!ctx)return;const {uid,root,valid}=ctx;
 let rounds=null;root.append(el('p','muted','Create a single-elimination bracket, enter winners and copy the result to a community. This planner is local to this open screen; no game accounts or results are connected.'));
 const input=el('textarea');input.rows=6;input.maxLength=1320;input.placeholder='One player or team per line';input.setAttribute('aria-label','Tournament entrants');root.append(input);
 const board=el('div','nx-bracket');action(root,'Create bracket',()=>{if(!valid())return;if(rounds&&!confirm('Replace the existing bracket?'))return;rounds=nxBracketSeed(input.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean));render();});
 action(root,'Copy bracket',async()=>{if(!valid()||!rounds)return;const text=rounds.map((r,i)=>'Round '+(i+1)+'\n'+r.map(m=>(m.a||'TBD')+' vs '+(m.b||(i===0?'BYE':'TBD'))+(m.winner?' → '+m.winner:'')).join('\n')).join('\n\n');await navigator.clipboard.writeText(text);dialogError('Bracket copied.');});root.append(board);
 function render(){if(!valid())return;board.replaceChildren();for(const [i,r] of rounds.entries()){const col=el('section','nx-bracket-round');col.append(el('h3','','Round '+(i+1)));for(const [j,m] of r.entries()){const card=el('div','nx-hub-card');for(const n of [m.a,m.b]){const b=btn(n||(i===0?'BYE':'Awaiting result'),()=>{if(valid()){rounds=nxBracketChoose(rounds,i,j,n);render();}},m.winner===n&&n?'primary':'ghost');b.disabled=!m.a||!m.b;card.append(b);}col.append(card);}board.append(col);}const champion=rounds.at(-1)[0].winner;if(champion)board.prepend(el('h2','','Winner: '+champion));}
}
