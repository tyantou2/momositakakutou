const {test}=require('node:test'),assert=require('node:assert/strict');const D=require('../js/data.js');require('../js/combat.js');require('../js/online.js');
test('starter and custom maximum HP are rounded to 85% without altering attack stats',()=>{
 assert.deepEqual(D.cast.map(f=>D.profile(f).hp),[439,419,429,439]);
 for(let speed=1;speed<=10;speed++){const f=D.normalize({id:'custom-hp',heightScale:10,speed,power:7});const p=D.profile(f);assert.equal(p.hp,Math.round((475+6*(11-speed))*.85));assert.equal(p.damage,.85+.027*7);assert.equal(D.onlineFighter(JSON.parse(JSON.stringify(f))).speed,speed);}
});
test('KO and time-up results remain single, correct, and independent of subsequent ticks',()=>{
 for(const hp of [[0,30],[40,0],[0,0]]){const m=new D.Match({fighters:[D.cast[0],D.cast[1]],mode:'local'});m.phase='fight';m.fighters.forEach((f,i)=>f.hp=hp[i]);m.tick();assert.equal(m.result.reason,'KO');assert.equal(m.result.winner,hp[0]===hp[1]?null:hp[0]>hp[1]?0:1);assert.equal(m.drain().filter(e=>e.type==='over').length,1);m.tick();assert.equal(m.drain().length,0);}
 const m=new D.Match({fighters:[D.cast[0],D.cast[1]],mode:'local'});m.phase='fight';m.frame=7199;m.fighters[0].hp=m.fighters[0].p.hp*.5;m.fighters[1].hp=m.fighters[1].p.hp*.75;m.tick();assert.deepEqual(m.result,{winner:1,reason:'TIME UP'});
});

