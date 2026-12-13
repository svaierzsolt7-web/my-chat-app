const test=require('node:test');const assert=require('node:assert/strict');
global.document={getElementById:()=>null};
const {nxFinancePence:pence,nxFinanceSummary:summary,nxFinanceReply:reply,nxFinanceBlank:blank,nxFinanceValid:valid}=require('../nexus-finance.js');
const plan={...blank(),configured:true,month:'2026-12',income:85000,bills:40000,savings:10000,expenses:[{label:'Food',category:'Food',amount:15000}]};
test('integer pence and input validation',()=>{assert.equal(pence('10.01'),1001);assert.throws(()=>pence('-10'));assert.throws(()=>pence('1.001'));});
test('remaining plan and affordability',()=>{assert.equal(summary(plan).remaining,20000);assert.match(reply('Can I afford £120?',plan),/£80\.00/);assert.match(reply('Can I afford £250?',plan),/£50\.00/);});
test('savings and comparison',()=>{assert.match(reply('save in 6 months',plan),/£600\.00/);assert.match(reply('compare £45 and £60',plan),/£15\.00/);});
test('missing budget and malformed data',()=>{assert.match(reply('Can I afford £1?',blank()),/Set your monthly/);assert.throws(()=>valid({...plan,income:-1}));assert.equal(valid(plan),plan);});

test('comma-grouped amounts are not misread',()=>assert.match(reply('Can I afford £1,000?',plan),/£800\.00/));
