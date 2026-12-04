(function(D){
 "use strict";
 const ink='#281d38';
 function path(c,fill,fn,stroke=ink,w=2){c.beginPath();fn(c);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
 function oval(c,x,y,rx,ry,fill,stroke=ink,w=2){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
 function line(c,points,color=ink,w=2){c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.lineWidth=w;c.stroke();}
 function eye(c,kind,iris,a){
  if(kind>=62){
   const rx=(kind===63?4.5:kind===64?6:5.5)*(1+a.whiteWidth*.10), ry=(kind===64?7:10)*(1+a.whiteHeight*.10);
   oval(c,0,0,rx,ry,'#fff9ef',ink,1.2);c.save();c.clip();
   oval(c,0,1,rx*(kind===63?.77:.83)*(1+a.pupilWidth*.12),ry*.88*(1+a.pupilHeight*.12),iris,null);
   oval(c,1,-3,1.2,1.7,'#fff',null);oval(c,-1,4,.7,.8,'#fff',null);c.restore();return;
  }
  const n=kind<16?kind:kind-16, finish=kind<16?Math.floor(n/4):Math.floor(n/11), shapeKind=kind<16?n%4:n%11;
  const rx=(kind===60?8.5:kind===61?7:kind<16?8+(n%3):6+(shapeKind%4))*(1+a.whiteWidth*.10),ry=(kind===60||kind===61?10:kind<16?4+(n%5):4+(shapeKind%5))*(1+a.whiteHeight*.10);
  const tilt=(shapeKind%3-1)*2;
  if(kind<16&&[5,8,9,13].includes(kind)){
    line(c,[[-rx,0],[0,kind===9?2:-2],[rx,0]],ink,kind===8?3:2);
    if(kind!==13)oval(c,0,1,(kind===9?2:3)*(1+a.pupilWidth*.12),(kind===9?1.5:2)*(1+a.pupilHeight*.12),iris,null);
  }else{
    if(kind===60||kind===61)oval(c,0,0,rx,ry,'#fff9ef',ink,1.4);
    else path(c,'#fff9ef',p=>{p.moveTo(-rx,tilt);p.quadraticCurveTo(0,-ry-(shapeKind>=6?2:0),rx,-tilt);p.quadraticCurveTo(0,ry,-rx,tilt);},ink,1.4);
    const pr=kind===60?1.8:kind===61?4.8:kind===7?5:finish===1?3:finish===2?4.5:4;
    c.save();c.clip();oval(c,0,kind===60?2:1,pr*(1+a.pupilWidth*.12),(kind===60?2.4:kind===61?7.5:Math.min(ry,finish===3?4:6))*(1+a.pupilHeight*.12),iris,null);if(kind!==60)oval(c,1,-2,1.5,1.6,'#fff',null);c.restore();
  }
  if(finish===1)line(c,[[-rx,-ry*.6],[-rx-2,-ry*.6-3]],ink,1.5);
  if(finish===2)oval(c,-2,2,1,1,'#fff',null);
  if(finish===3)line(c,[[-rx,-ry*.5],[0,-ry],[rx,-ry*.5]],ink,2.7);
  if(kind===10)oval(c,3,3,1.5,1.5,'#fff',null);
  if(kind===11)line(c,[[rx-2,-ry*.6],[rx+2,-ry]],ink,2);
  if(kind===14)line(c,[[-rx,-ry*.7],[0,-ry-2],[rx,-ry*.7]],ink,1.5);
  if(kind===15)line(c,[[-rx,-ry*.5],[rx,-ry]],ink,2.5);
 }

 function draw(c,a){
  const skin=D.colors.skin[a.skin],hair=D.colors.hairColor[a.hairColor],cloth=D.colors.cloth[a.cloth],acc=D.colors.accessoryColor[a.accessoryColor];
  c.save();c.translate(0,-135);c.scale(1+a.faceWidth*.035,1+a.faceHeight*.035);c.translate(0,135);
  const back=a.hairBack||([2,6,27].includes(a.hair)?6:[3,24,25,26].includes(a.hair)?5:[5,18,19,20,21,22,23].includes(a.hair)?3:[9,15,16,17].includes(a.hair)?2:1);
  c.save();c.translate(0,-145);c.scale(1+a.hairWidth*.07,1+a.hairHeight*.07);c.translate(0,145);
  if(a.customHairEnabled)D.CustomHair.draw(c,a,"back");
  if(!a.customHairEnabled&&(a.hair!==32||a.hairBack)){
   if([2,3,4,6,7,11,12].includes(back)){
    const bottom=[2,12].includes(back)?-111:-90;
    for(const side of [-1,1]){c.save();c.scale(side,1);path(c,hair,p=>{p.moveTo(25,-175);p.quadraticCurveTo(48,-166,46,-145);p.lineTo(43,bottom);p.quadraticCurveTo(36,bottom+3,32,bottom-6);p.lineTo(32,-146);});c.restore();}
    if(back===4||back===11)for(let i=0;i<4;i++){oval(c,-40,-160+i*15,10,10,hair);oval(c,40,-160+i*15,10,10,hair);}
   }
   if(back===5||back===9){oval(c,back===9?40:-42,-156,12,12,hair);oval(c,back===9?46:-48,-126,13,back===9?28:35,hair);}
   if(back===6){oval(c,-43,-139,13,36,hair);oval(c,43,-139,13,36,hair);}
   if(back===7){for(let i=0;i<5;i++)oval(c,-39,-161+i*12,8,8,hair);}
   if(back===8||(!a.hairBack&&a.hair===6)){oval(c,-38,-170,13,13,hair);oval(c,38,-170,13,13,hair);}
   if(back===10){oval(c,0,-143,40,33,hair);line(c,[[-40,-143],[-34,-118]],hair,7);}
   if(back===11){for(let y=-168;y<=-123;y+=15){oval(c,-42,y,11,10,hair);oval(c,42,y,11,10,hair);}}
   if(back===12){oval(c,0,-140,45,37,hair);path(c,hair,p=>{p.moveTo(-38,-117);p.lineTo(-57,-121);p.lineTo(-48,-106);p.lineTo(-32,-114);});path(c,hair,p=>{p.moveTo(38,-117);p.lineTo(57,-121);p.lineTo(48,-106);p.lineTo(32,-114);});}
   if(back===14){for(const side of [-1,1]){c.save();c.scale(side,1);path(c,hair,p=>{p.moveTo(34,-130);p.bezierCurveTo(47,-139,55,-132,58,-118);p.lineTo(65,-105);p.quadraticCurveTo(56,-107,51,-114);p.lineTo(53,-104);p.quadraticCurveTo(40,-108,36,-119);});c.restore();}}
   if(back===13){for(const side of [-1,1]){c.save();c.scale(side,1);path(c,hair,p=>{p.moveTo(33,-137);p.quadraticCurveTo(46,-144,48,-131);p.lineTo(59,-117);p.lineTo(49,-120);p.lineTo(53,-110);p.quadraticCurveTo(37,-112,34,-123);});oval(c,39,-134,4,4,cloth);c.restore();}}
  }
  c.restore();
  for(const side of [-1,1]){const es=1+a.earSize*.08,rx=(a.ears===1?6:a.ears===2?11:9)*es,ry=(a.ears===3?9:a.ears===2?14:12)*es;oval(c,side*38,-128+a.earVertical,rx,ry,skin);if(a.ears===4)path(c,skin,p=>{p.moveTo(side*37,-132+a.earVertical);p.lineTo(side*46,-145+a.earVertical);p.lineTo(side*44,-125+a.earVertical);});}
  const face=a.face;const wide=[39,43,39,37,43,41,42,35,35,45,44,42,41][face];const bottom=[-97,-97,-91,-94,-97,-101,-94,-97,-91,-95,-99,-102,-101][face];
  path(c,skin,p=>{p.moveTo(-wide,-145);p.bezierCurveTo(-wide,-176,wide,-176,wide,-145);if(face===12){p.bezierCurveTo(wide+3,-119,27,-103,0,bottom);}else if(face===4||face===10){p.lineTo(wide,-116);p.quadraticCurveTo(wide-5,bottom,0,bottom);}else p.bezierCurveTo(wide+4,-115,wide-9,bottom,0,bottom);p.bezierCurveTo(-wide+9,bottom,-wide-4,-115,-wide,-145);});
  if(!a.customHairEnabled&&(a.hair!==32||a.hairFront)){
   const h=a.hair, front=a.hairFront||(h===4?12:h===31?11:h===8?3:h===11?4:h===7?8:h===10?7:h>=12?1+(h-12)%12:h===1?5:1);
   c.save();c.translate(0,-145+a.hairFrontVertical);c.scale((a.hairPartFlip?-1:1)*(1+a.hairWidth*.07),1+a.hairHeight*.07);c.translate(0,145);
   path(c,hair,p=>{p.moveTo(-42,-137);p.bezierCurveTo(-50,-168,-34,-185,0,-185);p.bezierCurveTo(32,-185,50,-167,42,-137);
    if(front===1){p.quadraticCurveTo(27,-150,7,-169);p.quadraticCurveTo(-6,-147,-39,-142);}
    else if(front===2){p.quadraticCurveTo(6,-148,-7,-169);p.quadraticCurveTo(-24,-148,-39,-142);}
    else if(front===3){p.quadraticCurveTo(30,-146,7,-166);p.lineTo(0,-157);p.lineTo(-7,-166);p.quadraticCurveTo(-30,-146,-39,-142);}
    else if(front===4){p.lineTo(39,-148);p.lineTo(-39,-148);p.lineTo(-39,-142);}
    else if(front===5){p.lineTo(35,-159);p.lineTo(15,-154);p.lineTo(0,-158);p.lineTo(-15,-154);p.lineTo(-35,-159);}
    else if(front===6){p.lineTo(39,-143);p.lineTo(-37,-160);p.lineTo(-39,-142);}
    else if(front===7){p.lineTo(35,-145);p.lineTo(19,-162);p.lineTo(7,-147);p.lineTo(0,-163);p.lineTo(-8,-147);p.lineTo(-20,-162);p.lineTo(-39,-142);}
    else if(front===8){for(let x=35;x>=-35;x-=10)p.lineTo(x,x%20===15?-145:-158);}
    else if(front===9){p.quadraticCurveTo(28,-146,18,-153);p.quadraticCurveTo(8,-143,0,-153);p.quadraticCurveTo(-9,-143,-19,-153);p.lineTo(-39,-142);}
    else if(front===10){p.quadraticCurveTo(0,-137,-39,-142);}
    else if(front===11){p.quadraticCurveTo(0,-173,-39,-142);}
    else if(front===12){p.quadraticCurveTo(0,-177,-39,-142);}
    else if(front===13){p.quadraticCurveTo(30,-147,0,-150);p.quadraticCurveTo(-30,-147,-39,-142);}
    else if(front===14){p.quadraticCurveTo(25,-143,2,-151);p.lineTo(-12,-160);p.quadraticCurveTo(-26,-151,-39,-142);}
    else if(front===15){p.lineTo(36,-151);p.lineTo(12,-149);p.lineTo(4,-160);p.lineTo(-4,-160);p.lineTo(-12,-149);p.lineTo(-36,-151);}
    else if(front===16){p.quadraticCurveTo(27,-143,19,-153);p.quadraticCurveTo(9,-142,0,-152);p.quadraticCurveTo(-11,-141,-21,-153);p.lineTo(-39,-142);}
    else if(front===20||front===21){p.quadraticCurveTo(35,-142,24,-153);p.quadraticCurveTo(18,-160,11,-162);p.quadraticCurveTo(8,-153,4,-149);p.lineTo(0,front===20?-156:-150);p.quadraticCurveTo(-3,-151,-6,-149);p.lineTo(-10,-157);p.quadraticCurveTo(-19,-148,-28,-148);p.lineTo(-35,-131);p.lineTo(-39,-142);}
    else if(front===18){p.quadraticCurveTo(34,-143,16,-164);p.quadraticCurveTo(5,-156,-14,-150);p.quadraticCurveTo(-30,-145,-35,-128);p.lineTo(-39,-142);}
    else if(front===19){p.quadraticCurveTo(31,-146,4,-170);p.quadraticCurveTo(-8,-151,-27,-148);p.lineTo(-35,-126);p.lineTo(-39,-142);}
    else {p.quadraticCurveTo(30,-150,12,-165);p.quadraticCurveTo(2,-152,-14,-149);p.quadraticCurveTo(-24,-147,-29,-138);p.lineTo(-35,-126);p.lineTo(-39,-142);}
   });
   if(front===20||front===21)path(c,hair,p=>{p.moveTo(-38,-166);p.bezierCurveTo(-53,-179,-38,-190,-21,-187);p.bezierCurveTo(-8,-185,-7,-179,-10,-173);p.quadraticCurveTo(-26,-169,-38,-157);},null);
   if(!a.hairFront&&h>=12){const t=h-12;for(let j=0;j<1+Math.floor(t/12);j++)line(c,[[-31+j*8,-162],[(-10+j*5)+(t%3)*3,-172],[4+j*9,-167]],'#ffffff55',1.6);if(h===34)line(c,[[3,-177],[-3,-163],[-17,-152]],'#ffffff80',2);}
   c.restore();
  }
  if(a.customHairEnabled)D.CustomHair.draw(c,a,"front");
  if(a.headwear===1||a.headwear===2){line(c,[[-39,-155],[39,-155]],acc,7);if(a.headwear===2){oval(c,-40,-155,4,4,acc);line(c,[[-41,-153],[-48,-145]],acc,3);}}
  if(a.headwear===3||a.headwear===4)path(c,acc,p=>{p.moveTo(-41,-157);p.quadraticCurveTo(-40,-190,0,-191);p.quadraticCurveTo(40,-190,41,-157);});
  if(a.headwear===3)line(c,[[0,-157],[49,-154]],acc,5);
  if(a.headwear===5)oval(c,0,-181,39,11,acc);
  if(a.headwear===6){oval(c,-24,-178,10,6,acc);oval(c,-8,-178,10,6,acc);oval(c,-16,-178,4,4,acc);}
  if(a.headwear===7)path(c,acc,p=>{p.moveTo(-20,-174);p.lineTo(-24,-196);p.lineTo(-11,-186);p.lineTo(0,-201);p.lineTo(11,-186);p.lineTo(24,-196);p.lineTo(20,-174);});
  if(a.headwear===8){c.beginPath();c.arc(0,-154,37,Math.PI,0);c.strokeStyle=acc;c.lineWidth=5;c.stroke();}
  if(a.earrings){for(const side of [-1,1]){if(a.earrings===3)oval(c,side*40,-117,4,6,'#ffffff00',acc);else if(a.earrings===4){line(c,[[side*40,-123],[side*40,-111]],acc,2);line(c,[[side*45,-117],[side*35,-117]],acc,2);}else oval(c,side*40,-119,a.earrings===2?4:a.earrings===6?3.5:2.5,a.earrings===5?5:a.earrings===6?4:2.5,acc,null);}}
  const dist=15+(a.eyeSpacing-1)*2+a.eyeDistance*.8,ey=-130+a.eyeVertical;
  for(const side of [-1,1]){
   const x=side*dist,by=ey-14+a.browVertical,brow=D.colors.browColor[a.browColor]||hair;
   c.save();c.translate(x+side*a.browDistance,by+(a.brows===10?2:0));const b=a.brows,tilt=b<12?(b===3||b===11?-.14:b===4||b===10?.14:0):((b-12)%6-2.5)*.075;c.rotate(side*(a.browAngle*.04+tilt));const bw=(b===25?5:b===24?8:b===6?4:b===7?11:b>=12?5+(b-12)%5:8)*(1+a.browSize*.07),bend=b>=24?-2:b===8?-4:b===9?-3:b<12?(b%4===0?-2:0):(b>=18?-3:1);line(c,[[-bw,0],[0,bend],[bw,0]],brow,b===1||b===11?4:b>=24?1.5:b===2?1.5:b===9?2:b>=18?3.5:2.7);c.restore();
   c.save();c.translate(x,ey);c.rotate(side*a.eyeAngle*.035);const scale=.78+a.eyeSize*.22;c.scale(side*scale*(1+a.eyeWidth*.08),scale*(1+a.eyeHeight*.08));eye(c,a.eyes,D.colors.eyeColor[a.eyeColor],a);if(a.eyelashes){const rx=a.eyes===63?4.5:a.eyes===64?6:a.eyes===62?5.5:8;for(let j=0;j<a.eyelashes;j++)line(c,[[rx-1,-5+j*3],[rx+3,-8+j*2]],ink,1.5);}c.restore();
  }
  if(a.glasses){const gc=D.colors.glassesColor[a.glassesColor],z=1+a.glassesSize*.06,wz=1+a.glassesWidth*.06;c.save();c.translate(a.glassesHorizontal,ey+a.glassesVertical);c.scale(z*wz,z);for(const side of [-1,1]){const x=side*dist,g=a.glasses;if(g>=10){const t=g-10,rx=8+t%5,ry=6+Math.floor(t/5)*3;oval(c,x,0,rx,ry,t%2?'#27233ba0':'#ffffff12',gc);if(t%3===0)line(c,[[x-rx,-ry],[x+rx,-ry]],gc,3);}else if([2,5,6,9].includes(g))oval(c,x,0,g===5?12:g===6?12:g===9?11:10,g===6?7:g===5?11:g===9?8:9,g===9?'#ffb9d430':'#ffffff12',gc);else {c.fillStyle=g===3?'#211d2b':'#ffffff12';c.strokeStyle=gc;c.lineWidth=g===4?1.5:3;c.fillRect(x-10,-8,g===7?22:20,g===7?12:16);c.strokeRect(x-10,-8,g===7?22:20,g===7?12:16);if(g===8)line(c,[[x-10,-8],[x+10,-8]],gc,5);}}line(c,[[-dist+10,0],[dist-10,0]],gc,2);c.restore();}
  oval(c,-26,-113,6,2.5,'#df777855',null);oval(c,26,-113,6,2.5,'#df777855',null);
  if(a.faceDetail===1||a.faceDetail===7){oval(c,-26,-114,8,4,'#dd718599',null);oval(c,26,-114,8,4,'#dd718599',null);}
  if(a.faceDetail===2){oval(c,-29,-112,2,2,'#b67469',null);oval(c,29,-112,2,2,'#b67469',null);}
  if(a.faceDetail===3){for(const side of [-1,1])line(c,[[side*10,-118],[side*21,-117],[side*27,-120]],'#aa786e',1);}if(a.faceDetail===5){for(const side of [-1,1])line(c,[[side*11,-112],[side*15,-107],[side*13,-103]],'#aa786e',1);}
  if(a.faceDetail===4){line(c,[[-12,-151],[0,-152],[12,-151]],'#aa786e',1);line(c,[[-9,-155],[0,-156],[9,-155]],'#aa786e',1);}
  if(a.faceDetail===6){for(const side of [-1,1])for(let i=0;i<3;i++)oval(c,side*(20+i*4),-114-(i%2)*2,1,1,'#aa786e',null);}
  c.save();c.translate(a.noseHorizontal,-118+a.noseVertical);const ns=1+a.noseSize*.08;c.scale(ns,ns);if(a.nose===4)path(c,'#d68e78',p=>{p.moveTo(0,-4);p.lineTo(-3,2);p.lineTo(3,2);},null);else if(a.nose===5||a.nose===8){line(c,[[1,-4],[-2,2],[2,3]],'#9d6256',1.5);if(a.nose===8)oval(c,0,2,2.5,1.5,'#c38470',null);}else if(a.nose){const n=a.nose;oval(c,0,0,1.2+(n%4)*.8,1.2+Math.floor(n/4)*.55,'#c38470',null);if(n>=9)line(c,[[-2,-2-Math.floor((n-9)/3)],[0,-4]],'#a96759',1);}c.restore();
  c.save();c.translate(a.mouthHorizontal,-107+a.mouthVertical);c.scale(1+a.mouthWidth*.08,1+a.mouthHeight*.08);const lip=D.colors.lipColor[a.lipColor],m=a.mouth;if([5,7,10].includes(m)||m>=30)oval(c,0,0,m===10?3:m>=30?4+(m-30):m===7?9:7,m===10?4:m>=30?2+(m-30)%3:3,'#572b3b',lip);else {const width=m===6?3:m>=12?4+(m-12)%6:m===1?9:m===3?10:m===9?7:8,curve=m===4?-5:m===2?-3:m===8?0:m===1?5:m===3?8:m===9?2:m>=12?(Math.floor((m-12)/6)-1)*4:4;c.beginPath();c.moveTo(-width,0);c.quadraticCurveTo(0,curve,width,0);c.strokeStyle=lip;c.lineWidth=m===11?4:m>=12?1.5:2;c.stroke();}c.translate(0,a.facialHairVertical);if(a.facialHair===1||a.facialHair===5){line(c,[[-8,-3],[0,-5],[8,-3]],hair,3);if(a.facialHair===5)line(c,[[-12,-7],[-8,-3],[0,-5],[8,-3],[12,-7]],hair,2);}if(a.facialHair===2||a.facialHair===6)oval(c,0,7,5,a.facialHair===6?5:2.5,hair,null);if(a.facialHair===3||a.facialHair===4){line(c,[[-16,1],[-12,9],[0,12],[12,9],[16,1]],hair,a.facialHair===4?4:2);if(a.facialHair===4)line(c,[[-8,-3],[0,-5],[8,-3]],hair,3);}c.restore();
  c.save();c.translate(a.markHorizontal,a.markVertical);if(a.mark===1||a.mark===4)oval(c,a.mark===1?-22:8,-116,1.7,1.7,'#62404a',null);if(a.mark===2||a.mark===8)for(const x of (a.mark===8?[-27,-22,-17,17,22,27]:[-27,-22,-17]))oval(c,x,-115,1.2,1.2,'#a45d56',null);if(a.mark===3||a.mark===5){line(c,[[-29,-126],[-19,-117]],'#a85360',2);if(a.mark===5)line(c,[[-27,-117],[-20,-126]],'#a85360',1.5);}if(a.mark===6){line(c,[[-22,-123],[-22,-112]],'#d56679',2);line(c,[[-27,-118],[-17,-118]],'#d56679',2);}if(a.mark===7){oval(c,-23,-118,3,3,'#d56679',null);oval(c,-18,-118,3,3,'#d56679',null);}c.restore();
  c.restore();
 }
 D.FrontFace={draw};
})(Dojo);

