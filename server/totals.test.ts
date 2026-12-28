// Refund, savings and total calculations. Run with: npm test
import test from 'node:test'
import assert from 'node:assert/strict';
import { toReport } from './analyze.js';
const cat=(name:string,...transactions:any[])=>({name,total:999,percentage:1,transactions});
const base=(o:any)=>toReport({categories:[],insights:[],incomeSources:[{name:'Payroll',total:4200}],totalIncome:9999,...o})!;
const amz=['14/11/2026','AMAZON',64.2], ref=['18/11/2026','AMAZON REFUND',64.2,'Shopping'];
const flow=(r:any)=>Math.round((r.totalIncome-r.totalSpend)*100)/100;
test('refund in full: not income, not spending, shown as reversal',()=>{const r=base({categories:[cat('Shopping',amz),cat('Food & Dining',['01/11/2026','X',10])],refunds:[ref]});assert.equal(r.totalIncome,4200);assert.equal(r.totalSpend,10);assert.equal(r.reversalTransactions!.length,1);assert.deepEqual(r.categories.map(c=>c.name),['Food & Dining'])});
test('refund given three ways counts once',()=>{const r=base({incomeSources:[{name:'Payroll',total:4200},{name:'Amazon Refund',total:64.2}],categories:[cat('Shopping',amz,['15/11/2026','SHOE',50])],refunds:[ref],reversalTransactions:[{amount:64.2,originalTransaction:amz,reversalTransaction:ref.slice(0,3),note:'n'}]});assert.equal(r.totalIncome,4200);assert.equal(r.totalSpend,50);assert.equal(r.reversalTransactions!.length,1);assert.equal(r.reversalTransactions![0].note,'n')});
test('refund only filed under income is still removed',()=>{const r=base({incomeSources:[{name:'Payroll',total:4200},{name:'AMAZON REFUND',total:64.2}],categories:[cat('Shopping',amz,['15/11/2026','SHOE',50])]});assert.equal(r.totalIncome,4200);assert.equal(r.totalSpend,50)});
test('partial refund reduces category',()=>{const r=base({categories:[cat('Shopping',amz)],refunds:[['18/11/2026','PART',20,'Shopping']]});assert.equal(r.totalSpend,44.2);assert.equal(r.totalIncome,4200);assert.equal(r.categories[0].transactions!.length,2)});
test('refund of an earlier purchase is its own line, cash flow right',()=>{const r=base({categories:[cat('Food & Dining',['01/11/2026','X',10])],refunds:[['02/11/2026','OLD',64.2,'Shopping']]});assert.equal(flow(r),4254.2);assert.equal(r.incomeSources.at(-1)!.name,'Refunds')});
test('credit before purchase is not its refund',()=>{const r=base({categories:[cat('Shopping',amz)],refunds:[['01/11/2026','EARLY',64.2,'']]});assert.equal(r.reversalTransactions!.length,0);assert.equal(flow(r),4200)});
test('cash flow correct with two equal refunds',()=>{const r=base({categories:[cat('Shopping',amz,['15/11/2026','AMAZON',64.2])],refunds:[ref,['19/11/2026','AMAZON REFUND',64.2,'Shopping']]});assert.equal(r.totalSpend,0);assert.equal(r.reversalTransactions!.length,2)});
const rent=['02/11/2026','RENT',1450], g1=['10/11/2026','GYM',120], g2=['11/11/2026','GYM',120], nf=['03/11/2026','NETFLIX',15.49], food=['04/11/2026','WF',80];
const cats=[cat('Rent & Housing',rent),cat('Personal Care',g1,g2),cat('Subscriptions',nf),cat('Food & Dining',food)];
const ins=(impactAmount:any,...transactions:any[])=>({type:'saving',title:'t',description:'',impactAmount,savingSteps:[],transactions});
const dups=[{amount:120,daysBetween:1,reason:'',transactions:[g1,g2]}];
const imp=(r:any)=>r.insights.map((i:any)=>i.impactAmount);
test('rent is never a saving',()=>{const r=base({categories:cats,insights:[ins(1450,rent)]});assert.deepEqual(imp(r),[0]);assert.equal(r.insights[0].type,'recommendation')});
test('duplicate charge saves one of two',()=>assert.deepEqual(imp(base({categories:cats,duplicateTransactions:dups,insights:[ins(120,g1,g2)]})),[120]));
test('duplicate not counted twice across insights',()=>{const t=imp(base({categories:cats,duplicateTransactions:dups,insights:[ins(240,g1,g2),ins(240,g1,g2)]}));assert.ok(t[0]+t[1]<=150,String(t))});
test('subscription full, groceries a quarter, annualised capped, unsupported zero',()=>assert.deepEqual(imp(base({categories:cats,insights:[ins(186,nf),ins(80,food),ins(500),ins(-5,food)]})),[15.49,20,0,0]));
test('duplicate rent can be claimed back',()=>assert.deepEqual(imp(base({categories:[cat('Rent & Housing',rent,rent)],duplicateTransactions:[{transactions:[rent,rent]}],insights:[ins(1450,rent,rent)]})),[1450]));
test('totals come from transactions',()=>assert.equal(base({categories:cats,totalSpend:1}).totalSpend,1785.49));
test('empty report has no NaN',()=>{const r=toReport({categories:[],insights:[]})!;assert.equal(r.totalSpend,0);assert.ok(!JSON.stringify(r).includes('null'))});
