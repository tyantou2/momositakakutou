const {test}=require('node:test'),assert=require('node:assert/strict');
const D=require('../js/data.js');require('../js/combat.js');require('../js/online.js');
test('old custom fighters keep their original look and receive neutral face options',()=>{
 const old={id:'custom-old',height:4,look:{hair:2,eyes:1,skin:3,outfit:2}};
 const f=D.normalize(old);assert.equal(f.height,7);assert.equal(f.look.hair,2);assert.equal(f.look.eyes,1);assert.equal(f.look.outfit,2);assert.equal(f.look.eyeSize,1);assert.equal(f.look.glasses,0);
});
test('new appearance options survive saving and online character validation without changing stats',()=>{
 const look=Object.fromEntries(Object.entries(D.looks).map(([k,v])=>[k,v.length-1]));
 const f=D.normalize({id:'custom-test',height:6,heightScale:10,look});const received=D.onlineFighter(JSON.parse(JSON.stringify(f)));
 assert.deepEqual(received.look,f.look);assert.equal(received.speed,f.speed);assert.equal(received.height,f.height);
 for(const key of Object.keys(D.looks))assert.equal(f.look[key],D.looks[key].length-1);
});
test('fine adjustments retain all supported values online, clamp invalid values, and leave old characters unchanged',()=>{
 const old=D.normalize({id:'custom-old',look:{hair:1}});
 for(const key of Object.keys(D.faceAdjustments))assert.equal(old.look[key],0);
 const look=Object.fromEntries(Object.entries(D.faceAdjustments).map(([key,[min,max]],i)=>[key,i%2?min:max]));
 const f=D.normalize({id:'custom-fine',heightScale:10,look});
 const remote=D.onlineFighter(JSON.parse(JSON.stringify(f)));
 for(const key of Object.keys(look))assert.equal(remote.look[key],look[key],key);
 const malformed=D.normalize({look:{eyeWidth:999,eyeHeight:-999,mouthWidth:NaN}});
 assert.equal(malformed.look.eyeWidth,4);assert.equal(malformed.look.eyeHeight,-4);assert.equal(malformed.look.mouthWidth,0);
});
test('expanded hairstyles, face parts, colors and adjustments survive storage and network validation',()=>{
 assert.ok(D.looks.hair.length>=36);assert.ok(D.looks.hairFront.length*D.looks.hairBack.length>=169);assert.ok(D.looks.eyes.length>=60);assert.ok(D.looks.brows.length>=24);assert.ok(D.looks.mouth.length>=36);assert.ok(D.looks.face.length>=12);assert.ok(D.colors.hairColor.length>=20);
 const look={};for(const [key,values] of Object.entries({...D.looks,...D.colors}))look[key]=values.length-1;
 for(const [key,[min,max]] of Object.entries(D.faceAdjustments))look[key]=max;
 const saved=D.normalize({id:'custom-new',name:'ファイター',heightScale:10,look});const remote=D.onlineFighter(JSON.parse(JSON.stringify(saved)));
 assert.deepEqual(remote.look,saved.look);for(const [key,value] of Object.entries(look))assert.equal(remote.look[key],value,key);
 const old=D.normalize({id:'custom-old',heightScale:10,look:{hair:1,skin:2}});
 assert.equal(old.look.hair,1);assert.equal(old.look.skin,2);assert.equal(old.look.pantsColor,0);assert.equal(old.look.eyeColor,0);assert.equal(old.look.browSize,0);
});
test('older fighters retain their original angle and newly chosen front faces survive online sharing',()=>{
 const old=D.normalize({id:'custom-old',heightScale:10,look:{hair:2,eyes:1}});
 assert.equal(old.look.faceView,0);
 const front=D.normalize({id:'custom-front',heightScale:10,look:{faceView:1,hairFront:3,hairBack:5,eyes:42,glasses:2,eyeAngle:-2}});
 const remote=D.onlineFighter(JSON.parse(JSON.stringify(front)));
 assert.equal(remote.look.faceView,1);assert.deepEqual(remote.look,front.look);
});
test('independent eye and hair refinements retain valid values across online sharing and default to the old look',()=>{
 const old=D.normalize({id:'custom-old',heightScale:10,look:{eyes:6,hair:8}});
 for(const k of ['whiteWidth','whiteHeight','pupilWidth','pupilHeight','hairWidth','hairHeight','hairPartFlip'])assert.equal(old.look[k],0,k);
 const look={faceView:1,eyes:60,hairFront:16,hairPartFlip:1,whiteWidth:4,whiteHeight:-4,pupilWidth:-4,pupilHeight:4,hairWidth:3,hairHeight:-2};
 const next=D.normalize({id:'custom-new',heightScale:10,look});const remote=D.onlineFighter(JSON.parse(JSON.stringify(next)));
 for(const [k,v] of Object.entries(look))assert.equal(remote.look[k],v,k);
 const bad=D.normalize({look:{whiteWidth:200,pupilHeight:-99,hairWidth:NaN,hairPartFlip:99}});
 assert.equal(bad.look.whiteWidth,4);assert.equal(bad.look.pupilHeight,-4);assert.equal(bad.look.hairWidth,0);assert.equal(bad.look.hairPartFlip,1);
});
test('new clothes and hairstyle survive storage and online sharing without changing old fighters',()=>{
 const old=D.normalize({id:'custom-old',heightScale:10});assert.equal(old.look.bottom,0);assert.equal(old.look.socks,0);
 const f=D.normalize({id:'custom-new',heightScale:10,look:{hairFront:17,hairBack:13,outfit:12,bottom:2,socks:1}});
 const remote=D.onlineFighter(JSON.parse(JSON.stringify(f)));
 for(const k of ['hairFront','hairBack','outfit','bottom','socks'])assert.equal(remote.look[k],f.look[k]);
});
test('head size changes only appearance and survives saving and online transfer',()=>{
 const base=D.normalize({id:'custom-size',heightScale:10,look:{faceView:1}});
 const small=D.normalize({...base,look:{...base.look,headSize:-4}});
 assert.equal(base.look.headSize,0);assert.equal(D.onlineFighter(JSON.parse(JSON.stringify(small))).look.headSize,-4);
 assert.deepEqual(D.profile(small),D.profile(base));
});
test('new eyes and bangs survive save and online transfer with older choices unchanged',()=>{
 for(const eyes of [62,63,64])for(const hairFront of [18,19]){
  const fighter=D.normalize({id:'custom-parts',heightScale:10,look:{eyes,hairFront,faceView:1}});
  const remote=D.onlineFighter(JSON.parse(JSON.stringify(fighter)));
  assert.equal(remote.look.eyes,eyes);assert.equal(remote.look.hairFront,hairFront);
 }
 const previous=D.normalize({id:'custom-old',heightScale:10,look:{eyes:61,hairFront:17}});
 assert.equal(previous.look.eyes,61);assert.equal(previous.look.hairFront,17);
});
test('eyelashes, curved brows and visual body size persist without altering combat',()=>{
 const base=D.normalize({id:'custom-old',heightScale:10});
 assert.equal(base.look.bodySize,0);assert.equal(base.look.eyelashes,0);
 for(const eyelashes of [0,1,2,3])for(const brows of [24,25]){
  const f=D.normalize({...base,look:{...base.look,eyelashes,brows,bodySize:-4}});
  const remote=D.onlineFighter(JSON.parse(JSON.stringify(f)));
  assert.equal(remote.look.eyelashes,eyelashes);assert.equal(remote.look.brows,brows);assert.equal(remote.look.bodySize,-4);
  assert.deepEqual(D.profile(f),D.profile(base));
 }
});
test('rounded cheek and tied hairstyle options survive sharing and preserve earlier choices',()=>{
 for(const hairFront of [20,21]){
  const look={faceView:1,face:12,hairFront,hairBack:14};
  const f=D.normalize({id:'custom-new',heightScale:10,look});
  assert.deepEqual(D.onlineFighter(JSON.parse(JSON.stringify(f))).look,f.look);
  for(const [key,value] of Object.entries(look))assert.equal(f.look[key],value);
 }
 const old=D.normalize({look:{face:3,hairFront:18,hairBack:13}});
 assert.equal(old.look.face,3);assert.equal(old.look.hairFront,18);assert.equal(old.look.hairBack,13);
});
test('drawn hair is bounded and preserved across saving and online transfer',()=>{
 const look={customHairEnabled:1,customHair:[{layer:'front',points:[[0,-180],[20,-150],[-20,-140]]},{layer:'back',points:[[-35,-150],[-60,-110],[-30,-120]]}]};
 const f=D.normalize({id:'custom-hair',heightScale:10,look});assert.deepEqual(f.look.customHair,look.customHair);
 assert.deepEqual(D.onlineFighter(JSON.parse(JSON.stringify(f))).look.customHair,look.customHair);
 const bad=D.normalize({look:{customHairEnabled:1,customHair:[{layer:'front',points:[[999,-999],[1,-150],[0,-150]]},{layer:'evil',points:[[0,0],[0,0],[0,0]]}]}});
 assert.equal(bad.look.customHair.length,1);assert.deepEqual(bad.look.customHair[0].points[0],[80,-215]);
 assert.deepEqual(D.normalize({}).look.customHair,[]);
});

