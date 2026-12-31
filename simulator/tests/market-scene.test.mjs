import {test} from 'node:test';
import assert from 'node:assert/strict';
import {marketIssue,marketCounter} from '../market-scene.js';
import {fresh} from '../engine.js';
import {marketIn} from '../core.js';
test('Stall view displays only sealed inventory; no money or game clock changes',()=>{
 const g=fresh();g.started=true;
 const batch={id:9,size:16,qty:11,name:'Clover & Pine',art:'Wing',ink:'Indigo',unit:92};
 g.batches=[batch];const before=JSON.stringify(g);
 const html=marketCounter(g,16);assert.equal((html.match(/class="marketJar"/g)||[]).length,8);assert.match(html,/11 × 16 oz/);assert.match(html,/\+3/);
 assert.match(marketCounter(g,8),/No sealed jars/);assert.equal(JSON.stringify(g),before);
});
test('Stall eligibility follows the same day, stock, permit, hours and fee constraints as the market action',()=>{
 const g=fresh();g.started=true;g.batches=[{id:9,size:16,qty:12,name:g.name,art:g.art,ink:g.ink,unit:92}];g.cash=40000;
 assert.match(marketIssue(g,16,1200),/Saturday/);
 g.day+=marketIn(g.day);assert.equal(marketIssue(g,16,1200),'');
 assert.match(marketIssue(g,8,1200),/Bottle honey/);
 g.hours=3;assert.match(marketIssue(g,16,1200),/four work hours/);g.hours=10;
 g.cash=0;assert.match(marketIssue(g,16,1200),/cover the stall fee/);g.cash=40000;
 g.difficulty='realistic';g.permitUntil=g.day-1;assert.match(marketIssue(g,16,1200),/permit/);g.permitUntil=g.day+1;
 assert.match(marketIssue(g,16,0),/price/);assert.equal(marketIssue(g,16,1200),'');
 g.lastMarket=g.day;assert.match(marketIssue(g,16,1200),/complete/);
});
