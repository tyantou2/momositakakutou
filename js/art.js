(function (D) {
  "use strict";
  const images = {};
  for (const f of [...D.cast,...Object.values(D.headmanForms||{})]) {
    if (!f.image) continue;
    const img = new Image();
    img.src = f.image;
    images[f.id] = img;
  }
  const yanPoses=new Image();yanPoses.src="assets/yan-poses.webp";
  const outline = "#281d38";
  function ellipse(c,x,y,rx,ry,fill,stroke=outline) {
    c.beginPath();
    c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    c.fillStyle=fill;
    c.fill();
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=2; c.stroke(); }
  }
  function shape(c,fill,draw,stroke=outline) {
    c.beginPath(); draw(c); c.closePath(); c.fillStyle=fill; c.fill();
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=2; c.stroke(); }
  }
  function paint(c, x,y, radius, bright,dark) {
    const g=c.createRadialGradient(x-radius*.28,y-radius*.33,1,x,y,radius);
    g.addColorStop(0,bright); g.addColorStop(1,dark);
    return g;
  }
  function blend(hex,target,amount) {
    const v=parseInt(hex.slice(1),16);
    const t=parseInt(target.slice(1),16);
    const channel=i=>Math.round(((v>>i)&255)*(1-amount)+((t>>i)&255)*amount);
    return "rgb("+[16,8,0].map(channel).join(",")+")";
  }
  function line(c,points,color,width) {
    c.beginPath(); c.moveTo(...points[0]);
    for (const point of points.slice(1)) c.lineTo(...point);
    c.strokeStyle=color; c.lineWidth=width; c.lineJoin="round"; c.lineCap="round"; c.stroke();
  }
  function glove(c,x,y,r,color) {
    ellipse(c,x-5,y+8,r*.67,r*.48,blend(color,"#451c39",.38));
    ellipse(c,x,y,r,r*.82,paint(c,x,y,r,blend(color,"#fff4e4",.40),blend(color,"#2e1534",.36)));
    ellipse(c,x-r*.28,y-r*.34,r*.30,r*.10,"#ffffff46",null);
    c.beginPath(); c.moveTo(x-r*.34,y+r*.67); c.quadraticCurveTo(x-r*.12,y+r*.19,x+r*.36,y+r*.26); c.lineWidth=1.6; c.strokeStyle="#4b264b82"; c.stroke();
  }
  function custom(c,f,walk,extension,guard) {
    const a=f.look;
    const skin=D.colors.skin[a.skin], hair=D.colors.hairColor[a.hairColor], cloth=D.colors.cloth[a.cloth], g=D.colors.glove[a.glove];
    const hg=paint(c,-17,-156,53,blend(hair,"#ffd7ec",.26),blend(hair,"#191225",.37));
    const cg=paint(c,-1,-57,48,blend(cloth,"#f9e3fc",.27),blend(cloth,"#301b42",.46));
    const sg=paint(c,-1,-130,53,blend(skin,"#fff8dc",.37),blend(skin,"#af496c",.37));
    c.save();c.translate(4,-135);c.scale(1+a.faceWidth*.035,1+a.faceHeight*.035);c.translate(-4,135);
    if ([2,3,5,6,9].includes(a.hair)) {
      ellipse(c,-44,-138,17,a.hair===2?31:42,hg);
      if (a.hair===2) ellipse(c,38,-143,15,26,hg);
      ellipse(c,-38,-160,6,7,cloth);
      if(a.hair===6){ellipse(c,-35,-165,11,11,hg);ellipse(c,33,-166,11,11,hg);}
    }
    c.restore();
    for (const side of [-1,1]) {
      const x=side*18, stride=walk*side;
      line(c,[[x*.72,-44],[x+stride*.6,-27],[x+stride,-9]],outline,25);
      line(c,[[x*.72,-44],[x+stride*.6,-27],[x+stride,-9]],"#403958",21);
      ellipse(c,x+stride+5,-6-Math.max(0,stride*.18),17,8,"#2d243f");
      line(c,[[x+stride-5,-3],[x+stride+13,-3]],"#e0b3b3",2);
    }
    line(c,[[-20,-73],[-32,-57],[-26,-81]],outline,22);
    line(c,[[-20,-73],[-32,-57],[-26,-81]],cloth,18);
    glove(c,-25,-83-(guard?8:0),12,g);
    shape(c,cg,p=>{p.moveTo(-21,-85);p.quadraticCurveTo(2,-105,27,-84);p.quadraticCurveTo(42,-64,30,-37);p.quadraticCurveTo(3,-26,-28,-39);p.quadraticCurveTo(-37,-67,-21,-85);});
    ellipse(c,7,-91,15,14,skin);
    if (a.outfit===0) {
      line(c,[[-18,-81],[9,-56],[25,-82]],"#ffe2d2",5);
      line(c,[[-27,-47],[29,-44]],"#26213b",8);
      line(c,[[4,-47],[13,-43],[19,-33]],"#e6b6b9",3);
    } else if (a.outfit===1) {
      line(c,[[11,-81],[12,-44]],"#e7bccc",4);
      line(c,[[-23,-52],[-8,-51]],"#f7a4a9",3);
    } else if(a.outfit===2) {
      line(c,[[-17,-81],[-20,-67]],"#ffdbca",3);
      line(c,[[25,-82],[28,-68]],"#ffdbca",3);
      ellipse(c,2,-60,8,8,"#ffdbca",null);
    } else if(a.outfit===3){
      line(c,[[-20,-81],[4,-70],[25,-81]],"#d4c1dc",4);
      line(c,[[-13,-47],[18,-47]],"#221b36",3);
    } else {
      line(c,[[-19,-78],[3,-63],[25,-78]],"#fff0e8",3);
      line(c,[[-23,-52],[27,-52]],"#ffffff90",3);
    }
    c.save();c.translate(4,-135);c.scale(1+a.faceWidth*.035,1+a.faceHeight*.035);c.translate(-4,135);
    ellipse(c,-36,-128,9,11,sg);
    shape(c,sg,p=>{p.moveTo(-36,-149);p.bezierCurveTo(-26,-178,35,-170,44,-146);p.bezierCurveTo(a.face===1?57:53,-108,28,a.face===2?-88:-94,8,a.face===2?-89:-97);p.bezierCurveTo(-15,a.face===2?-89:-95,-42,-109,-36,-149);});
    shape(c,hg,p=>{
      p.moveTo(-39,-123);p.bezierCurveTo(-55,-147,-40,-177,-12,-181);p.bezierCurveTo(14,-191,41,-171,44,-151);
      if(a.hair===0){p.quadraticCurveTo(23,-146,5,-165);p.quadraticCurveTo(2,-145,-32,-139);}
      else if(a.hair===1){p.lineTo(30,-151);p.lineTo(24,-159);p.lineTo(11,-147);p.lineTo(3,-159);p.lineTo(-28,-143);}
      else if(a.hair===4){p.quadraticCurveTo(17,-169,-10,-170);p.quadraticCurveTo(-32,-163,-38,-141);}
      else if(a.hair===8){p.quadraticCurveTo(31,-144,12,-166);p.quadraticCurveTo(6,-151,-5,-149);p.quadraticCurveTo(-19,-150,-31,-139);}
      else if(a.hair===10){p.lineTo(40,-174);p.lineTo(26,-169);p.lineTo(21,-189);p.lineTo(5,-173);p.lineTo(-5,-193);p.lineTo(-15,-171);p.lineTo(-29,-183);p.lineTo(-31,-138);}
      else if(a.hair===11){p.lineTo(41,-145);p.lineTo(-30,-145);p.lineTo(-31,-138);}
      else if(a.hair===7){p.lineTo(34,-172);p.lineTo(22,-165);p.lineTo(16,-184);p.lineTo(4,-170);p.lineTo(-7,-186);p.lineTo(-23,-164);p.lineTo(-31,-138);}
      else{p.quadraticCurveTo(18,-145,11,-168);p.quadraticCurveTo(4,-144,-31,-138);}
    });
    line(c,[[-31,-159],[-20,-169],[-5,-174]],"#ffffff45",3);
    for (const x of [5-(a.eyeSpacing-1)*3-a.eyeDistance,32+(a.eyeSpacing-1)*3+a.eyeDistance]) {
      const y=(x<15?-129:-130)+a.eyeVertical;
      const eyebrow=a.eyes===0 ? 4 : a.eyes===1 ? -1 : 2;
      const browTilt=a.brows===3?-4:a.brows===4?4:0;
      line(c,[[x-7,y-12-eyebrow+browTilt+a.browVertical+a.browAngle],[x+4,y-11-browTilt+a.browVertical-a.browAngle]],blend(hair,"#1c1530",.44),a.brows===1?5:a.brows===2?1.5:3);
      const size=.78+a.eyeSize*.22,ey=(a.eyes===5?4.2:8.5)*size*(1+a.eyeHeight*.08),ex=7.3*size*(1+a.eyeWidth*.08);
      ellipse(c,x,y,ex,ey,"#fff6e8");
      ellipse(c,x+2,y,ex*.63,ey*.8,D.colors.eyeColor[a.eyeColor],null);
      ellipse(c,x+3,y-3,1.6,2,"#ffffff",null);
      if(a.eyes===3||a.eyes===4)line(c,[[x-7,y-ey+(a.eyes===3?-2:2)],[x+7,y-ey+(a.eyes===3?2:-2)]],outline,2.5);
    }
    if(a.glasses){
      c.save();c.translate(18.5,-130+a.eyeVertical+a.glassesVertical);c.scale(1+a.glassesSize*.06,1+a.glassesSize*.06);c.translate(-18.5,130);
      for(const x of [5-(a.eyeSpacing-1)*3-a.eyeDistance,32+(a.eyeSpacing-1)*3+a.eyeDistance]){
        if(a.glasses===2)ellipse(c,x,-130,10,9,"#ffffff25","#211c29");
        else {c.fillStyle=a.glasses===3?"#211d2bd9":"#ffffff15";c.strokeStyle="#211c29";c.lineWidth=3;c.fillRect(x-10,-138,20,16);c.strokeRect(x-10,-138,20,16);}
      }
      line(c,[[15,-130],[22,-130]],"#211c29",3);
      c.restore();
    }
    ellipse(c,-13,-116,7.5,3.5,"#e8677299",null);
    ellipse(c,39,-118,5.5,3,"#e8677299",null);
    c.save();c.translate(23,-118+a.noseVertical);c.scale(1+a.noseSize*.08,1+a.noseSize*.08);c.translate(-23,118);
    if(a.nose===1)ellipse(c,23,-118,1.8,1.4,"#b86f61",null);
    if(a.nose===2)ellipse(c,23,-118,3.5,2.3,"#d68e78",null);
    c.restore();
    c.save();c.translate(21,-112+a.mouthVertical);c.scale(1+a.mouthWidth*.08,1);c.translate(-21,112);
    c.beginPath();c.moveTo(14,-112);c.quadraticCurveTo(22,a.mouth===2?-116:a.mouth===1?-102:a.mouth===3?-99:a.eyes===2?-101:-107,29,-114);c.strokeStyle="#833c4e";c.lineWidth=2;c.stroke();
    if(a.facialHair===1)line(c,[[15,-113],[21,-115],[27,-113]],hair,3);
    if(a.facialHair===2)ellipse(c,21,-103,6,3,hair,null);
    c.restore();
    c.save();c.translate(a.markHorizontal,a.markVertical);
    if(a.mark===1)ellipse(c,-4,-117,1.8,1.8,"#62404a",null);
    if(a.mark===2)for(const x of [-15,-9,-3])ellipse(c,x,-119,1.4,1.4,"#a45d56",null);
    if(a.mark===3)line(c,[[-22,-126],[-12,-117]],"#a85360",2);
    c.restore();c.restore();
    const fore=[36+extension*.62,-78-extension*.16-(guard?14:0)];
    const shoulder=[16,-69];
    line(c,[shoulder,[25+extension*.22,-54],fore],outline,24);
    line(c,[shoulder,[25+extension*.22,-54],fore],a.outfit===2?skin:cloth,20);
    glove(c,fore[0],fore[1],15,g);
  }
  function mascot(c,f,height,extension,guard,pose={}) {
    const img = images[f.id];
    if (!img?.complete || !img.naturalWidth) return;
    const { crop, align, glove:hand, shoulder } = f.sprite;
    if(f.id==="yan" && pose.strike && yanPoses.complete && yanPoses.naturalWidth) {
      const [source,anchor]=pose.strike===2?[[1088,6,370,500],.403]:[[582,6,345,500],.394];
      const width=height*source[2]/source[3];
      c.drawImage(yanPoses,...source,-width*anchor,-height,width,height);return;
    }
    const width=height*crop[2]/crop[3], left=-width*align;
    c.drawImage(img,...crop,left,-height,width,height);
    if(f.id==="yan")return;
    if (extension<=.5 && !guard) return;
    const end=[left+width*hand[0]+extension,-height*(1-hand[1])-extension*.18-(guard?12:0)];
    const start=[left+width*shoulder[0],-height*(1-shoulder[1])];
    const mitt=f.mitt || (f.id==="momokage"?"#3e4876":"#eb7d9a");
    const radius=height*.063;
    line(c,[start,end],outline,radius*1.48);
    line(c,[start,end],f.arm,radius*1.29);
    if(f.id.startsWith('headman')){
      c.save();c.translate(end[0],end[1]);c.rotate(-.15);c.fillStyle='#17151f';c.fillRect(-radius*.9,-radius*.6,radius*1.65,radius*1.25);c.strokeStyle='#e54748';c.lineWidth=2;c.strokeRect(-radius*.9,-radius*.6,radius*1.65,radius*1.25);for(let i=0;i<4;i++)ellipse(c,radius*.68,-radius*.45+i*radius*.30,radius*.25,radius*.18,'#e8aa75',null);c.restore();
    }else glove(c,end[0],end[1],radius,mitt);
  }
  function draw(c,f,x,y,h,face,pose={}) {
    c.save();
    c.translate(x,y);
    c.scale(face,1);
    c.rotate(pose.tilt||0);
    const height=h*(pose.squash||1);
    if (f.image) mascot(c,f,height,pose.extend||0,pose.guard,pose);
    else {
      c.scale(height/181,height/181);
      custom(c,f,pose.walk||0,(pose.extend||0)*181/height,pose.guard);
    }
    c.restore();
  }
  function portrait(canvas,f,icon=false,faceZoom=false) {
    const c=canvas.getContext("2d");
    c.clearRect(0,0,canvas.width,canvas.height);
    const p=D.profile(f);
    const h=canvas.height*(icon ? .77 : .69*p.visual);
    c.save();
    if(faceZoom){c.translate(canvas.width*.5,canvas.height*.48);c.scale(2.15,2.15);c.translate(-canvas.width*.49,-(canvas.height*.92-h*.76));}
    ellipse(c,canvas.width*.5,canvas.height*.93,canvas.width*.25,canvas.height*.031,"#100d1d64",null);
    draw(c,f,canvas.width*.49,canvas.height*.92,h,1);
    c.restore();
    const img=images[f.id];
    if (img && !img.complete) img.addEventListener("load",()=>portrait(canvas,f,icon,faceZoom),{once:true});
  }
  function stage(c,y) {
    for (const x of [D.LIMIT.left,D.LIMIT.right]) {
      c.save();
      c.translate(x,y+13);
      c.shadowColor="#ffafcc"; c.shadowBlur=8;
      line(c,[[-18,4],[14,-3]],"#ffd1b1a8",2);
      line(c,[[-10,8],[22,1]],"#f3a8ca65",1);
      c.restore();
    }
  }
  function fighter(c,f,t,ground) {
    const appearance=D.Headman.look(f);
    const atk=f.attack;
    const recoil=f.impact?Math.sin((18-f.impact)/18*Math.PI):0;
    const y=ground-f.lift-recoil*18;
    const bob=f.lift ? 0 : f.moving ? Math.abs(Math.sin(t*.24+f.index))*6 : Math.sin(t*.075+f.index)*2;
    const active=atk && (atk.move.beats.some(beat=>Math.abs(atk.age-atk.wind-beat)<=4) || atk.spent && atk.age<32);
    const charge=atk && !active && atk.age<atk.wind;
    const evade=f.dodge>0;
    const flankDash=atk?.key==='flank' && atk.age<atk.wind;
    const crush=f.data.id==="momokage" && atk?.key==="crush";
    const followThrough=crush && atk.age>=atk.wind?Math.max(0,1-(atk.age-atk.wind)/18):0;
    const lean=recoil?-.13-recoil*.30:flankDash?.24:active?.14:charge?-.11:evade?-.20:f.exhaustion?.22:f.stun?-.13:followThrough*.14;
    const rushPulse=atk?.key==="rush" && active?1-Math.min(...atk.move.beats.map(beat=>Math.abs(atk.age-atk.wind-beat)))/4:1;
    const extend=['shot','bathwall','geyser'].includes(atk?.key)?0:active?Math.max(24,atk.move.reach*.54+f.p.reach)*(.30+.70*rushPulse):followThrough*57;
    const h=f.p.bodyHeight;
    c.save();
    if(flankDash){
      for(let i=2;i>0;i--){c.globalAlpha=.11;draw(c,appearance,f.x-atk.travelFace*i*20,y,h,f.face,{tilt:lean,squash:.92});}
      c.globalAlpha=1;
    }
    if(atk?.key==="rush" && active && atk.age>=atk.wind+5) {
      const trails=atk.age>=atk.wind+13?3:1;
      for(let i=trails;i>0;i--){c.globalAlpha=.13;draw(c,appearance,f.x-f.face*i*13,y,h,f.face,{tilt:lean,extend:extend*.6});}
      c.globalAlpha=1;
    }
    if(atk?.key==="azure" && atk.age<=atk.wind+19) {
      for(let i=3;i>0;i--) {
        c.globalAlpha=.10*(4-i);
        draw(c,appearance,f.x-f.face*i*27,y,h,f.face,{tilt:lean,extend});
      }
      c.globalAlpha=1;c.strokeStyle="#9bfbff";c.lineWidth=2;
      for(let i=0;i<5;i++)line(c,[[f.x-f.face*(48+i*17),y-h*.35-i*15],[f.x+f.face*(45+extend),y-h*.38-i*15]],"#6bf2ff88",2);
      ellipse(c,f.x+f.face*h*.19,y-h*.77,6,2,"#eaffff",null);
    }
    c.translate(-f.face*recoil*29,0);
    const shadow=c.createRadialGradient(f.x,ground,1,f.x,ground,82);
    shadow.addColorStop(0,"#120e1edf");shadow.addColorStop(1,"#120e1e00");
    c.globalAlpha=1-f.lift/250;
    ellipse(c,f.x,ground+4,Math.max(37,h*.38),Math.max(9,h*.065),shadow,null);
    c.globalAlpha=1;
    if (evade && f.dodgeType==="back") {
      c.globalAlpha=.20;
      draw(c,appearance,f.x+f.face*30,y,h,f.face,{tilt:lean});
      c.globalAlpha=1;
    }
    if (evade) c.globalAlpha=.70;
    if (charge && atk.key!=="counter") {
      c.strokeStyle=atk.move.color || "#ffd19c";c.lineWidth=atk.key==="light"?2:5;
      c.globalAlpha=.34+.46*(atk.age/atk.wind);
      c.beginPath();c.arc(f.x+f.face*21,y-h*.48,Math.max(30,h*.41),-.6,2.3);c.stroke();c.globalAlpha=1;
      if(atk.key==="heavy") {
        ellipse(c,f.x+f.face*(h*.29),y-h*.39,13,13,"#ffd0868c",null);
      }
    }
    if(f.hp<=0) c.globalAlpha=.64;
    const squash=f.exhaustion?.88:f.guard?.955:flankDash?.92:evade && f.dodgeType==="spot"?.91:1;
    const strike=active?(atk.key==="heavy" || atk.key==="azure" && atk.age>=atk.wind+12?2:1):0;
    draw(c,appearance,f.x,y-bob,h,f.face,{tilt:f.hp<=0?-.42:lean,squash,extend,guard:f.guard,walk:f.moving?Math.sin(t*.29)*9:0,strike});
    if(crush && (charge || active)) {
      const progress=charge?atk.age/atk.wind:1;
      const radius=12+progress*18;
      const x=f.x+f.face*(h*.24+extend), fy=y-h*.40-extend*.18;
      const glow=c.createRadialGradient(x,fy,2,x,fy,radius*2.1);
      glow.addColorStop(0,"#fff9f1e8");glow.addColorStop(.35,"#ffbbdbbd");glow.addColorStop(1,"#ff88c500");
      ellipse(c,x,fy,radius*2.1,radius*1.7,glow,null);
      c.strokeStyle="#ffe1ee";c.lineWidth=2;
      c.beginPath();c.ellipse(x,fy,radius,radius*.8,progress*3,0,Math.PI*1.7);c.stroke();
    }
    if (f.guard || atk?.key==="counter" && atk.age<=20) {
      c.strokeStyle=f.guard?"#a3dcffcf":"#f3beffcb"; c.lineWidth=3;
      c.beginPath(); c.ellipse(f.x+f.face*25,y-h*.50,Math.max(43,h*.25),h*.44,0,-1.32,1.05,f.face===-1); c.stroke();
    }
    if (active) {
      c.globalAlpha=.75;c.strokeStyle=atk.move.color||"#fff0c8";c.lineWidth=atk.move.stop>=6?6:3;
      c.beginPath();c.ellipse(f.x+f.face*(36+h*.14),y-h*.45,41+extend*.42,16,0,.2,2.5,f.face<0);c.stroke();
      c.globalAlpha=1;
    }
    if (f.exhaustion) {
      const dx=Math.cos(t*.09)*9;
      ellipse(c,f.x-13+dx,y-h*.91,3.4,3.4,"#ffd68d",null);
      ellipse(c,f.x+8-dx,y-h*.97,4.6,4.6,"#ffae8a",null);
    }
    c.restore();
  }
  const accents = {
    azure:["#082840","#80f7ff"],
    rush:["#40122f","#ff90bf"], crush:["#431d17","#ffd297"],
    counter:["#2c164d","#d6b7ff"], comet:["#0e324c","#9deaff"]
  };
  function cinematic(c,shot,animate) {
    if(shot.key==='morph'){D.HeadmanArt.transform(c,shot,animate);return;}
    const {a,key,age}=shot;
    const f=a.data;
    const move=D.moves[key];
    const [dark,bright]=accents[key];
    const direction=a.face;
    const p=age/(shot.duration || D.RULES.cutIn);
    const enter=Math.min(1,p*8);
    const exit=Math.min(1,(1-p)*9);
    const travel=animate?(1-enter)**2*205:0;
    const left=direction>0;
    const fighterX=(left?370:910)-direction*travel;
    const labelX=left?666:614;
    c.save();
    c.globalAlpha=Math.min(1,.62+enter*.38)*exit;
    const bg=c.createLinearGradient(0,0,1280,650);
    bg.addColorStop(0,dark);bg.addColorStop(.56,"#21132f");bg.addColorStop(1,"#0b0b1d");
    c.fillStyle=bg;c.fillRect(0,0,1280,650);
    c.save();c.translate(640,325);c.scale(direction,1);
    c.lineCap="butt";
    for(let i=0;i<12;i++){
      const span=animate?(p*(i%3+1)*97):0;
      c.globalAlpha=exit*(.065+i*.011);
      if(key==="crush" || key==="counter"){
        c.beginPath();c.ellipse(-216,16,86+i*36+span*.4,115+i*24,0,0,2*Math.PI);c.strokeStyle=bright;c.lineWidth=i%3===0?4:1;c.stroke();
      } else {
        const y=(i-6)*53;
        line(c,[[-700+span,y],[520+span,y-240]],bright,i%3===0?5:1.5);
      }
    }
    c.restore();
    c.save();
    c.globalAlpha=exit*.94;c.translate(fighterX+(animate?Math.sin(p*4)*11*direction:0),548);
    c.shadowColor=bright;c.shadowBlur=animate?27:14;
    draw(c,f,0,0,key==="crush"?394:371,direction,{tilt:direction>0?.065:.035,extend:key==="counter"?0:27,guard:key==="counter"});
    c.restore();
    c.globalAlpha=exit*enter;
    c.strokeStyle=bright;c.lineWidth=2;
    c.beginPath();c.moveTo(left?610:55,418);c.lineTo(left?1225:664,418);c.stroke();
    c.fillStyle=bright;c.textAlign=left?"left":"right";
    c.font="900 25px 'Yu Gothic UI',sans-serif";c.fillText("必殺技　/　"+move.type,labelX,274);
    c.fillStyle="#fff3f1";c.font="900 65px 'Yu Gothic UI',sans-serif";
    c.shadowColor=dark;c.shadowBlur=13;c.fillText(move.label,labelX,362,565);
    c.fillStyle="#ead3ed";c.shadowBlur=0;c.font="800 25px 'Yu Gothic UI',sans-serif";c.fillText(f.name,labelX,399,510);
    c.restore();
  }
  function effects(c,fx,y) {
    const colors={ hit:"#ffe6ae",block:"#9ce1ff",break:"#ff896e",evade:"#80ead7",perfect:"#ffe393",counter:"#e6acff",miss:"#e9d2ee",special:"#ffd7f3",tired:"#ffad88",spent:"#eed0e3" };
    const labels={hit:"HIT",block:"GUARD",break:"ガード崩し",evade:"DODGE",perfect:"ジャスト回避",counter:"COUNTER",miss:"空振り",step:"",special:"",meter:"ゲージ不足",tired:"スタミナ切れ",spent:"使用上限"};
    for (const e of fx) {
      if(e.rush && e.age<28) {
        const t=e.age/28,x=e.point,cy=y-(e.lift||0)-e.b.p.bodyHeight*.45,beat=e.rushBeat;
        c.save();c.globalAlpha=1-t;c.translate(x,cy);c.scale(e.a.face,1);
        c.strokeStyle=beat===4?"#fff3fc":"#ff9bcf";c.lineWidth=beat===4?5:3;
        c.beginPath();c.ellipse(0,0,10+t*(beat===4?145:45+beat*10),8+t*(beat===4?90:32),-.2,0,2*Math.PI);c.stroke();
        if(beat===1){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;line(c,[[Math.cos(a)*12,Math.sin(a)*10],[Math.cos(a)*(32+t*35),Math.sin(a)*(25+t*25)]],"#ffc6e6",3);}}
        if(beat===2 || beat===3){for(let i=0;i<beat*2;i++)line(c,[[-75-t*45,(i-beat)*12],[25+t*35,(i-beat)*10-8]],i%2?"#fff4fd":"#ff8acb",beat===3?3:2);}
        if(beat===4){for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2);c.beginPath();c.ellipse(25+t*52,0,18+t*45,9+t*20,0,0,2*Math.PI);c.stroke();c.restore();}}
        c.restore();
      }
      if(e.azure && e.age<25) {
        const t=e.age/25,x=e.point ?? e.b.x,cy=y-(e.lift||0)-e.b.p.bodyHeight*.45;
        c.save();c.globalAlpha=1-t;c.translate(x,cy);c.scale(e.a.face,1);
        line(c,[[-125*t,-65*t],[125*t,65*t]],"#eaffff",e.finisher?11:5);
        line(c,[[-105*t,80*t],[105*t,-80*t]],"#66edff",e.finisher?8:3);
        c.strokeStyle="#70f2ff";c.lineWidth=e.finisher?6:3;c.beginPath();c.ellipse(0,0,18+t*(e.finisher?170:70),12+t*65,-.4,0,Math.PI*2);c.stroke();c.restore();
        if(e.azureBeat===2){c.save();c.globalAlpha=(1-t)*.75;for(let i=0;i<6;i++)line(c,[[x-e.a.face*(100+t*90),cy-35+i*13],[x+e.a.face*(24+t*50),cy-42+i*13]],i%2?'#c5ffff':'#38ccff',3);c.restore();}
        if(e.finisher){c.save();c.globalAlpha=(1-t)*.75;c.strokeStyle='#e6ffff';c.lineWidth=9*(1-t);c.beginPath();c.ellipse(x,cy,25+t*210,15+t*110,-.3,0,Math.PI*2);c.stroke();c.restore();}
      }
      const age=e.age/36;
      const color=colors[e.type]||"#f4cfeb";
      const x=e.point ?? e.a.x;
      const height=y-(e.lift || 0)-Math.min(126,(e.b || e.a).p.bodyHeight*.53);
      c.save();
      c.globalAlpha=Math.min(1,(1-age)*1.7);
      const impact=["hit","block","break","counter","perfect"].includes(e.type);
      if(e.crush && age<.75) {
        c.save();c.translate(x,height);c.scale(e.a.face,1);
        const ring=28+age*240;
        c.globalAlpha=(1-age/.75)*.85;
        c.shadowColor="#ff93c8";c.shadowBlur=28;
        c.strokeStyle="#ffa2ce";c.lineWidth=17*(1-age);
        c.beginPath();c.ellipse(0,0,ring,ring*.60,0,0,Math.PI*2);c.stroke();
        c.strokeStyle="#fff2f4";c.lineWidth=5*(1-age);
        c.beginPath();c.ellipse(9,0,ring*.76,ring*.46,0,0,Math.PI*2);c.stroke();
        for(let i=0;i<7;i++) {
          const angle=-1.05+i*.35;
          line(c,[[Math.cos(angle)*ring*.75,Math.sin(angle)*ring*.6],[Math.cos(angle)*(ring+32),Math.sin(angle)*(ring+32)*.6]],"#ffe5f0",3);
        }
        c.restore();
      }
      if (impact && age<.61) {
        c.translate(x,height);
        for(let i=0;i<9;i++) {
          const angle=i*Math.PI*2/9+.2;
          const start=12+age*65, end=start+9+(1-age)*(e.heavy?29:18);
          line(c,[[Math.cos(angle)*start,Math.sin(angle)*start],[Math.cos(angle)*end,Math.sin(angle)*end]],color, e.heavy?4:2.5);
        }
        ellipse(c,0,0,16*(1-age),15*(1-age),color,null);
        c.translate(-x,-height);
      }
      const label=e.rush?e.rushBeat+" / 4 HIT":e.type==="special" ? D.moves[e.key].label : labels[e.type];
      if (label) {
        c.font="900 "+(e.heavy?32:24)+"px 'Yu Gothic UI', sans-serif";
        c.textAlign="center";c.lineWidth=6;c.strokeStyle="#23132d";c.fillStyle=color;
        const textX=D.clamp(x,115,1165), textY=height-35-age*44;
        c.strokeText(label,textX,textY);c.fillText(label,textX,textY);
      }
      c.restore();
    }
  }
  function impactFrame(c,fx,ground) {
    const hit=fx.find(e=>(e.crush || e.finisher || e.rushFinish) && (e.type==="hit" || e.type==="break") && e.age<=2);
    if(!hit) return;
    const x=hit.point, y=ground-(hit.lift || 0)-Math.min(126,hit.b.p.bodyHeight*.53);
    c.save();
    c.fillStyle="#1e1025b8";c.fillRect(0,0,1280,650);
    const flash=c.createRadialGradient(x,y,4,x,y,hit.rushFinish?180:258);
    flash.addColorStop(0,"#fffdf8");flash.addColorStop(.20,hit.azure?"#d4ffffe8":"#ffe1f4e8");
    flash.addColorStop(.48,hit.azure?"#63eaffa8":"#ff8bc0a8");flash.addColorStop(1,hit.azure?"#63eaff00":"#ff8bc000");
    c.fillStyle=flash;c.fillRect(0,0,1280,650);
    for(let i=0;i<14;i++) {
      const angle=Math.PI*2*i/14+.12;
      line(c,[[x+Math.cos(angle)*32,y+Math.sin(angle)*26],[x+Math.cos(angle)*(i%2?154:224),y+Math.sin(angle)*(i%2?105:158)]],"#fff1fa",i%2?3:7);
    }
    c.restore();
  }
  D.Art={draw,portrait,stage,fighter,cinematic,effects,impactFrame};
})(Dojo);


