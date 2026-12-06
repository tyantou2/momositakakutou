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
    const bodyScale=1+a.bodySize*.055;
    c.save();c.translate(0,96*(1-bodyScale));
    const skin=D.colors.skin[a.skin], hair=D.colors.hairColor[a.hairColor], cloth=D.colors.cloth[a.cloth], g=D.colors.glove[a.glove];
    const hg=paint(c,-17,-156,53,blend(hair,"#ffd7ec",.26),blend(hair,"#191225",.37));
    const cg=paint(c,-1,-57,48,blend(cloth,"#f9e3fc",.27),blend(cloth,"#301b42",.46));
    const sg=paint(c,-1,-130,53,blend(skin,"#fff8dc",.37),blend(skin,"#af496c",.37));
    c.save();c.translate(0,-96);c.scale(1+a.headSize*.07,1+a.headSize*.07);c.translate(0,96);
    c.save();c.translate(4,-135);c.scale(1+a.faceWidth*.035,1+a.faceHeight*.035);c.translate(-4,135);
    c.save();c.translate(0,-145);c.scale(1+a.hairWidth*.07,1+a.hairHeight*.07);c.translate(0,145);
    if(a.faceView!==1&&a.customHairEnabled)D.CustomHair.draw(c,a,"back");
    if (a.faceView!==1 && !a.customHairEnabled && !a.hairBack && [2,3,5,6,9].includes(a.hair)) {
      ellipse(c,-44,-138,a.hair===9?13:17,a.hair===2?31:a.hair===5?51:a.hair===9?27:42,hg);
      if (a.hair===2) ellipse(c,38,-143,15,26,hg);
      if (a.hair===5) ellipse(c,35,-141,10,35,hg);
      ellipse(c,-38,-160,6,7,cloth);
      if(a.hair===6){ellipse(c,-35,-165,11,11,hg);ellipse(c,33,-166,11,11,hg);}
    }
    if(a.faceView!==1 && !a.customHairEnabled && !a.hairBack && a.hair>=12 && a.hair<28){
      const style=a.hair-12, isLong=style>=6, tail=style>=12;
      if(isLong){
        if(tail){ellipse(c,-43,-154,9,9,hair);ellipse(c,-50,-127,style%3===0?11:15,style%3===1?30:38,hg);}
        else {ellipse(c,-40,-137,16,style===9?41:37,hg);ellipse(c,32,-140,12,style===10?34:29,hg);}
        if(style===10||style===15)for(let k=0;k<3;k++)ellipse(c,-48,-119+k*12,6,7,blend(hair,"#fff4e4",.12));
        if(style===11)ellipse(c,-39,-156,8,8,cloth);
      }else if(style>=3){ellipse(c,-39,-145,14,23,hg);ellipse(c,34,-145,12,20,hg);}
    }
    if(a.faceView!==1 && !a.customHairEnabled && a.hairBack){
      const back=a.hairBack;
      if(back===1){ellipse(c,-39,-145,12,20,hg);}
      if(back===2||back===3||back===4){ellipse(c,-39,-139,15,back===2?26:back===3?49:45,hg);ellipse(c,34,-142,11,back===2?22:back===3?38:32,hg);}
      if(back===4)for(let k=0;k<4;k++)ellipse(c,-47,-121-k*13,8,8,hg);
      if(back===5||back===9){ellipse(c,-42,-157,8,7,cloth);ellipse(c,back===5?-49:38,-130,12,36,hg);}
      if(back===6){ellipse(c,-43,-139,13,34,hg);ellipse(c,38,-139,13,34,hg);}
      if(back===7){ellipse(c,-43,-143,11,29,hg);for(let k=0;k<4;k++)ellipse(c,-44,-125+k*9,6,6,blend(hair,"#ffffff",.12));}
      if(back===8){ellipse(c,-35,-170,12,12,hg);ellipse(c,33,-170,12,12,hg);}
      if(back===10)line(c,[[-42,-148],[-38,-130],[-34,-117]],hair,8);
      if(back===11){for(const [x,y] of [[-39,-159],[-44,-145],[-42,-130],[36,-150],[39,-135]])ellipse(c,x,y,11,10,hg);}
      if(back===12){ellipse(c,-39,-140,14,25,hg);shape(c,hg,p=>{p.moveTo(-49,-123);p.lineTo(-58,-127);p.lineTo(-51,-111);p.lineTo(-36,-119);});}
      if(back===14){shape(c,hg,p=>{p.moveTo(-37,-133);p.bezierCurveTo(-50,-141,-58,-133,-60,-119);p.lineTo(-66,-105);p.quadraticCurveTo(-56,-108,-51,-115);p.lineTo(-53,-104);p.quadraticCurveTo(-40,-108,-35,-121);});}
      if(back===13){shape(c,hg,p=>{p.moveTo(-37,-140);p.quadraticCurveTo(-48,-142,-49,-130);p.lineTo(-58,-116);p.lineTo(-48,-119);p.lineTo(-52,-109);p.quadraticCurveTo(-38,-112,-35,-124);});ellipse(c,-40,-134,4,4,cloth);}
    }
    c.restore();c.restore();c.restore();
    c.save();c.translate(0,-96);c.scale(bodyScale,bodyScale);c.translate(0,96);
    for (const side of [-1,1]) {
      const x=side*18, stride=walk*side;
      line(c,[[x*.72,-44],[x+stride*.6,-27],[x+stride,-9]],outline,21);
      line(c,[[x*.72,-44],[x+stride*.6,-27],[x+stride,-9]],a.bottom?skin:D.colors.pantsColor[a.pantsColor],17);
      if(a.bottom&&a.socks)line(c,[[x+stride*(a.socks===2?.75:.92),a.socks===2?-19:-13],[x+stride,-9]],"#f7f3ea",16);
      ellipse(c,x+stride+5,-6-Math.max(0,stride*.18),14,7,D.colors.shoeColor[a.shoeColor]);
      line(c,[[x+stride-5,-3],[x+stride+13,-3]],"#e0b3b3",2);
    }
    if(a.bottom)shape(c,D.colors.pantsColor[a.pantsColor],p=>{p.moveTo(-25,-46);p.lineTo(25,-46);p.lineTo(a.bottom===2?32:25,-28);p.quadraticCurveTo(0,-23,a.bottom===2?-32:-25,-28);});
    // The far arm sits behind the torso, with its glove forward (positive X).
    const rearShoulder=[10,-76],rearElbow=[31,-59],rearWrist=[42,-75-(guard?7:0)];
    line(c,[rearShoulder,rearElbow,rearWrist],outline,18);
    line(c,[rearShoulder,rearElbow,rearWrist],a.outfit===2?skin:cloth,14);
    glove(c,rearWrist[0],rearWrist[1],10,g);
    shape(c,cg,p=>{p.moveTo(-21,-85);p.quadraticCurveTo(2,-105,27,-84);p.quadraticCurveTo(42,-64,30,-37);p.quadraticCurveTo(3,-26,-28,-39);p.quadraticCurveTo(-37,-67,-21,-85);});
    shape(c,skin,p=>{p.moveTo(-7,-101);p.lineTo(17,-101);p.lineTo(16,-87);p.quadraticCurveTo(5,-81,-7,-88);});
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
    } else if(a.outfit===4) {
      line(c,[[-19,-78],[3,-63],[25,-78]],"#fff0e8",3);
      line(c,[[-23,-52],[27,-52]],"#ffffff90",3);
    } else if(a.outfit===5){
      line(c,[[-12,-83],[4,-76],[19,-83]],"#f7d7c9",3);
    } else if(a.outfit===6){
      line(c,[[-17,-84],[3,-72],[14,-85]],"#f7d7c9",4);line(c,[[4,-72],[4,-42]],"#f7d7c9",2);
    } else if(a.outfit===7){
      line(c,[[-20,-78],[2,-60],[22,-78]],"#f7d7c9",4);line(c,[[2,-60],[2,-42]],"#f7d7c9",2);
    } else if(a.outfit===8){
      for(const x of [-17,-5,7,19])line(c,[[x,-76],[x,-41]],"#ffffff70",4);
    } else if(a.outfit===9){
      ellipse(c,2,-64,10,10,"#efc978");line(c,[[-26,-48],[29,-48]],"#efc978",4);
    } else if(a.outfit===10){
      line(c,[[-22,-83],[7,-57],[23,-82]],"#fff8ef",7);line(c,[[-27,-47],[29,-44]],"#292133",8);
    } else if(a.outfit===11) {
      line(c,[[-21,-74],[25,-74]],"#ffffffa0",4);line(c,[[-21,-52],[25,-52]],"#ffffffa0",4);
    } else {
      shape(c,"#fff8ed",p=>{p.moveTo(-14,-84);p.lineTo(0,-76);p.lineTo(12,-85);p.lineTo(5,-69);p.lineTo(-4,-69);});
    }
    c.restore();
    c.save();c.translate(0,-96);c.scale(1+a.headSize*.07,1+a.headSize*.07);c.translate(0,96);
    if(a.faceView===1)D.FrontFace.draw(c,a);
    else {
    c.save();c.translate(4,-135);c.scale(1+a.faceWidth*.035,1+a.faceHeight*.035);c.translate(-4,135);
    ellipse(c,-36,-128+a.earVertical,(a.ears===1?6:a.ears===2?11:9)*(1+a.earSize*.08),(a.ears===3?9:11)*(1+a.earSize*.08),sg);
    if(a.ears===4)shape(c,sg,p=>{p.moveTo(-38,-128+a.earVertical);p.lineTo(-47,-144+a.earVertical);p.lineTo(-44,-121+a.earVertical);});
    shape(c,sg,p=>{const f=a.face,wide=({1:56,3:51,5:56,7:47,8:47,9:60,11:54})[f]||53,chin=({2:-89,3:-92,5:-91,6:-91,8:-89,9:-94,10:-94,11:-100})[f]||-97;p.moveTo(-36,-149);p.bezierCurveTo(-26,-178,35,-170,44,-146);if(f===12){p.bezierCurveTo(50,-116,30,-100,8,-100);}else if(f===4||f===10){p.lineTo(f===10?39:42,-113);p.quadraticCurveTo(34,-96,8,chin);}else p.bezierCurveTo(wide,-108,28,chin+3,8,chin);p.bezierCurveTo(-15,chin+2,f===6?-35:-42,-109,-36,-149);});
    c.save();c.translate(0,-145);c.scale((a.hairPartFlip?-1:1)*(1+a.hairWidth*.07),1+a.hairHeight*.07);c.translate(0,145);
    if(!a.customHairEnabled&&a.hairFront){
      c.save();c.translate(0,a.hairFrontVertical);
      shape(c,hg,p=>{const k=a.hairFront;p.moveTo(-39,-123);p.bezierCurveTo(-55,-147,-40,-177,-12,-181);p.bezierCurveTo(14,-191,41,-171,44,-151);
        if(k===20||k===21){p.quadraticCurveTo(34,-145,17,-163);p.quadraticCurveTo(12,-153,7,-150);p.lineTo(3,k===20?-157:-151);p.lineTo(-4,-150);p.lineTo(-9,-157);p.quadraticCurveTo(-20,-148,-29,-143);p.lineTo(-34,-130);p.lineTo(-31,-138);}
        else if(k===1){p.quadraticCurveTo(26,-148,4,-168);p.quadraticCurveTo(-4,-147,-32,-139);}
        else if(k===2){p.quadraticCurveTo(30,-142,18,-158);p.quadraticCurveTo(8,-169,-8,-168);p.quadraticCurveTo(-21,-157,-31,-140);}
        else if(k===3){p.quadraticCurveTo(30,-144,12,-166);p.quadraticCurveTo(6,-151,-4,-148);p.quadraticCurveTo(-20,-151,-31,-139);}
        else if(k===4){p.lineTo(39,-145);p.lineTo(-31,-145);p.lineTo(-31,-138);}
        else if(k===5){p.lineTo(35,-157);p.lineTo(20,-153);p.lineTo(4,-157);p.lineTo(-11,-152);p.lineTo(-31,-143);}
        else if(k===6){p.lineTo(38,-145);p.lineTo(-29,-161);p.lineTo(-31,-138);}
        else if(k===7){p.lineTo(34,-148);p.lineTo(18,-163);p.lineTo(9,-148);p.lineTo(-1,-164);p.lineTo(-31,-140);}
        else if(k===8){p.lineTo(34,-145);p.lineTo(25,-156);p.lineTo(15,-147);p.lineTo(5,-157);p.lineTo(-5,-147);p.lineTo(-18,-155);p.lineTo(-31,-138);}
        else if(k===9){p.quadraticCurveTo(31,-150,20,-154);p.quadraticCurveTo(11,-144,1,-155);p.quadraticCurveTo(-9,-146,-18,-154);p.lineTo(-31,-139);}
        else if(k===10){p.quadraticCurveTo(16,-141,-8,-151);p.quadraticCurveTo(-23,-144,-31,-138);}
        else if(k===11){p.quadraticCurveTo(22,-169,-1,-171);p.quadraticCurveTo(-20,-165,-31,-138);}
        else if(k===12){p.quadraticCurveTo(23,-175,2,-175);p.quadraticCurveTo(-25,-173,-34,-142);}
        else if(k===13){p.quadraticCurveTo(18,-145,-5,-151);p.quadraticCurveTo(-27,-146,-34,-142);}
        else if(k===14){p.quadraticCurveTo(20,-143,3,-151);p.lineTo(-12,-160);p.lineTo(-31,-138);}
        else if(k===15){p.lineTo(33,-150);p.lineTo(12,-149);p.lineTo(4,-160);p.lineTo(-7,-149);p.lineTo(-31,-138);}
        else if(k===16){p.quadraticCurveTo(25,-143,16,-153);p.quadraticCurveTo(6,-142,-3,-152);p.quadraticCurveTo(-15,-141,-24,-153);p.lineTo(-31,-138);}
        else if(k===18){p.quadraticCurveTo(31,-145,13,-165);p.quadraticCurveTo(-2,-154,-21,-148);p.lineTo(-32,-129);p.lineTo(-31,-138);}
        else if(k===19){p.quadraticCurveTo(30,-148,3,-170);p.quadraticCurveTo(-10,-152,-25,-146);p.lineTo(-33,-128);p.lineTo(-31,-138);}
        else{p.quadraticCurveTo(23,-149,9,-165);p.quadraticCurveTo(-4,-150,-23,-147);p.lineTo(-31,-132);p.lineTo(-31,-138);}
      });
      if(a.hairFront===20||a.hairFront===21)shape(c,hg,p=>{p.moveTo(-37,-164);p.bezierCurveTo(-52,-178,-40,-190,-23,-187);p.bezierCurveTo(-10,-185,-8,-180,-10,-173);p.quadraticCurveTo(-29,-168,-37,-154);},null);
      c.restore();
    }else if(!a.customHairEnabled&&a.hair!==32)shape(c,hg,p=>{
      p.moveTo(-39,-123);p.bezierCurveTo(-55,-147,-40,-177,-12,-181);p.bezierCurveTo(14,-191,41,-171,44,-151);
      if(a.hair===0){p.quadraticCurveTo(23,-146,5,-165);p.quadraticCurveTo(2,-145,-32,-139);}
      else if(a.hair===1){p.lineTo(30,-151);p.lineTo(24,-159);p.lineTo(11,-147);p.lineTo(3,-159);p.lineTo(-28,-143);}
      else if(a.hair===4){p.quadraticCurveTo(17,-169,-10,-170);p.quadraticCurveTo(-32,-163,-38,-141);}
      else if(a.hair===8){p.quadraticCurveTo(31,-144,12,-166);p.quadraticCurveTo(6,-151,-5,-149);p.quadraticCurveTo(-19,-150,-31,-139);}
      else if(a.hair===10){p.lineTo(40,-174);p.lineTo(26,-169);p.lineTo(21,-189);p.lineTo(5,-173);p.lineTo(-5,-193);p.lineTo(-15,-171);p.lineTo(-29,-183);p.lineTo(-31,-138);}
      else if(a.hair===11){p.lineTo(41,-145);p.lineTo(-30,-145);p.lineTo(-31,-138);}
      else if(a.hair===7){p.lineTo(34,-172);p.lineTo(22,-165);p.lineTo(16,-184);p.lineTo(4,-170);p.lineTo(-7,-186);p.lineTo(-23,-164);p.lineTo(-31,-138);}
      else if(a.hair===32){p.quadraticCurveTo(24,-170,7,-174);p.quadraticCurveTo(-25,-173,-36,-145);}
      else if(a.hair===30){p.lineTo(31,-172);p.lineTo(13,-170);p.lineTo(8,-199);p.lineTo(-8,-170);p.lineTo(-29,-143);}
      else if(a.hair>=12){const k=a.hair-12, fringe=k%4;if(fringe===0){p.quadraticCurveTo(28,-150,8,-168);p.quadraticCurveTo(-5,-147,-32,-139);}else if(fringe===1){p.quadraticCurveTo(25,-166,4,-171);p.quadraticCurveTo(-6,-152,-32,-139);}else if(fringe===2){p.lineTo(31,-145);p.lineTo(11,-151);p.lineTo(-6,-146);p.lineTo(-31,-142);}else{p.quadraticCurveTo(27,-165,9,-169);p.quadraticCurveTo(-2,-158,-8,-148);p.quadraticCurveTo(-16,-155,-31,-139);}}
      else{p.quadraticCurveTo(18,-145,11,-168);p.quadraticCurveTo(4,-144,-31,-138);}
    });
    if(!a.customHairEnabled&&(a.hair!==32||a.hairFront))line(c,[[-31,-159+a.hairFrontVertical],[-20,-169+a.hairFrontVertical],[-5,-174+a.hairFrontVertical]],"#ffffff45",3);
    if(!a.customHairEnabled&&!a.hairFront&&a.hair===28){for(const [x,y] of [[-28,-169],[-16,-179],[0,-183],[18,-178],[33,-169]])ellipse(c,x,y,8,7,hg);}
    if(!a.customHairEnabled&&!a.hairFront&&a.hair===29){line(c,[[-30,-154],[-20,-163],[-12,-156],[-2,-166],[8,-158]],"#ffffff45",2);}
    if(!a.customHairEnabled&&!a.hairFront&&a.hair===31){line(c,[[-35,-150],[-25,-165],[0,-172],[27,-160]],blend(hair,"#ffffff",.12),5);}
    if(!a.customHairEnabled&&!a.hairFront&&a.hair===33){line(c,[[-29,-153],[-19,-169],[1,-177],[25,-164]],"#ffffff75",3);}
    if(!a.customHairEnabled&&!a.hairFront&&a.hair===34){line(c,[[0,-176],[-4,-162],[-16,-150]],"#ffffff85",3);}
    if(!a.customHairEnabled&&!a.hairFront&&a.hair===35){line(c,[[-29,-145],[34,-145]],blend(hair,"#21152e",.5),4);}
    c.restore();
    if(a.customHairEnabled)D.CustomHair.draw(c,a,"front");
    const accessory=D.colors.accessoryColor[a.accessoryColor];
    if(a.headwear===1||a.headwear===2){line(c,[[-37,-154],[39,-153]],accessory,7);if(a.headwear===2){ellipse(c,-37,-153,5,4,accessory);line(c,[[-39,-151],[-48,-143]],accessory,4);}}
    if(a.headwear===3){shape(c,accessory,p=>{p.moveTo(-36,-159);p.quadraticCurveTo(-34,-190,2,-188);p.quadraticCurveTo(31,-188,38,-160);},outline);line(c,[[9,-159],[49,-157]],accessory,6);}
    if(a.headwear===4){shape(c,accessory,p=>{p.moveTo(-38,-157);p.quadraticCurveTo(-37,-188,0,-192);p.quadraticCurveTo(37,-187,40,-157);},outline);line(c,[[-38,-157],[40,-157]],blend(accessory,"#191225",.2),5);}
    if(a.headwear===5){ellipse(c,0,-180,39,12,accessory);ellipse(c,-4,-187,5,3,blend(accessory,"#191225",.25),null);}
    if(a.headwear===6){ellipse(c,-29,-177,10,6,accessory);ellipse(c,-13,-177,10,6,accessory);ellipse(c,-21,-177,4,4,blend(accessory,"#ffffff",.2));}
    if(a.headwear===7){shape(c,accessory,p=>{p.moveTo(-20,-174);p.lineTo(-25,-195);p.lineTo(-10,-185);p.lineTo(0,-201);p.lineTo(10,-185);p.lineTo(25,-195);p.lineTo(20,-174);});}
    if(a.headwear===8){c.beginPath();c.arc(2,-152,37,Math.PI*1.05,Math.PI*1.95);c.strokeStyle=accessory;c.lineWidth=5;c.stroke();}
    if(a.earrings===1)ellipse(c,-38,-121,2.5,2.5,accessory,null);
    if(a.earrings===2)ellipse(c,-38,-121,4,4,accessory,null);
    if(a.earrings===3)ellipse(c,-38,-117,4,6,"#ffffff00",accessory);
    if(a.earrings===4){line(c,[[-38,-123],[-38,-112]],accessory,2);line(c,[[-43,-117],[-33,-117]],accessory,2);}
    if(a.earrings===5){ellipse(c,-38,-122,2,2,accessory,null);ellipse(c,-38,-115,3,5,accessory,null);}
    if(a.earrings===6)ellipse(c,-38,-117,3,4,accessory);
    for (const x of [5-(a.eyeSpacing-1)*3-a.eyeDistance,32+(a.eyeSpacing-1)*3+a.eyeDistance]) {
      const y=(x<15?-129:-130)+a.eyeVertical;
      const eyebrow=a.eyes===0 ? 4 : a.eyes===1 ? -1 : 2;
      const newBrow=a.brows>=12?a.brows-12:-1;
      const browTilt=newBrow>=0?(newBrow%6-2.5)*1.3:[3,8,11].includes(a.brows)?-4:[4,10].includes(a.brows)?4:0;
      const bx=x+(x<15?-a.browDistance:a.browDistance), bw=(a.brows===6?4:a.brows===7?9:7)*(1+a.browSize*.07),by=y-12-eyebrow+a.browVertical+(a.brows===10?2:0);
      const bc=a.browColor?D.colors.browColor[a.browColor]:blend(hair,"#1c1530",.44);
      if(a.brows===8||a.brows===9||newBrow>=6){line(c,[[bx-bw,by+3+browTilt],[bx,by-3+a.browAngle],[bx+bw*.65,by+1-browTilt]],bc,newBrow>=6?2+(newBrow%2):a.brows===8?3:2);}
      else line(c,[[bx-bw,by+browTilt+a.browAngle],[bx+bw*.6,by+(a.brows===5?0:1)-browTilt-a.browAngle]],bc,a.brows===1||a.brows===11?5:a.brows===2?1.5:3);
      const generatedEye=a.eyes>=16?a.eyes-16:-1,eyeShape=generatedEye>=0?generatedEye%11:-1,eyeFinish=generatedEye>=0?Math.floor(generatedEye/11):0;
      const size=.78+a.eyeSize*.22,ey=(a.eyes>=60?10:generatedEye>=0?4.5+(eyeShape%4)*1.6:[5,8,9,12,13,15].includes(a.eyes)?4.2:a.eyes===6?10:8.5)*size*(1+a.eyeHeight*.08),ex=(a.eyes===60?8.5:a.eyes===61?7:a.eyes===63?4.5:a.eyes===64?6:a.eyes===62?5.5:generatedEye>=0?6+(eyeShape%3)*1.5:a.eyes===12?9:7.3)*size*(1+a.eyeWidth*.08);
      c.save();c.translate(x,y);c.rotate(a.eyeAngle*.035*(x<15?-1:1));c.translate(-x,-y);
      ellipse(c,x,y,ex*(1+a.whiteWidth*.10),ey*(1+a.whiteHeight*.10),"#fff6e8");
      c.save();c.clip();ellipse(c,x+(a.eyes===60?0:2),y+(a.eyes===60?2:0),(a.eyes===60?1.8:a.eyes===61?4.8:a.eyes>=62?ex*.83:ex*(a.eyes===7?.82:generatedEye>=0?.43+eyeFinish*.09:.63))*(1+a.pupilWidth*.12),(a.eyes===60?2.4:a.eyes===61?7.5:a.eyes>=62?ey*.88:ey*.8)*(1+a.pupilHeight*.12),D.colors.eyeColor[a.eyeColor],null);
      if(a.eyes!==60)ellipse(c,x+3,y-3,1.6,2,"#ffffff",null);c.restore();
      if(a.eyelashes){for(let j=0;j<a.eyelashes;j++)line(c,[[x+ex-1,y-ey*.5+j*3],[x+ex+3,y-ey*.8+j*2]],outline,1.5);}
      if(a.eyes===3||a.eyes===4)line(c,[[x-7,y-ey+(a.eyes===3?-2:2)],[x+7,y-ey+(a.eyes===3?2:-2)]],outline,2.5);
      if(a.eyes===8||a.eyes===9)line(c,[[x-ex,y-ey*.5],[x+ex,y-ey*.5]],outline,a.eyes===9?3:2);
      if(a.eyes===10){ellipse(c,x-1,y-1,2,2,"#fff",null);ellipse(c,x+4,y+3,1,1,"#fff",null);}
      if(a.eyes===11){line(c,[[x-ex,y-ey],[x-ex-3,y-ey-3]],outline,2);line(c,[[x+ex,y-ey],[x+ex+3,y-ey-3]],outline,2);}
      if(a.eyes===13)line(c,[[x-ex,y],[x,y-3],[x+ex,y]],outline,2);
      if(a.eyes===14)line(c,[[x-ex,y-ey],[x,y-ey-2],[x+ex,y-ey]],outline,2);
      if(a.eyes===15)line(c,[[x-ex,y-ey+2],[x+ex,y-ey-2]],outline,3);
      if(generatedEye>=0&&a.eyes<60){
        const tilt=(Math.floor(eyeShape/4)-1)*2;line(c,[[x-ex,y-ey+tilt],[x+ex,y-ey-tilt]],outline,eyeFinish===3?3:1.4);
        if(eyeFinish===1)line(c,[[x-ex,y-ey],[x-ex-2,y-ey-3]],outline,1.8);
        if(eyeFinish===2)ellipse(c,x-1,y-1,1.7,1.7,"#ffffff",null);
        if(eyeShape>=8)line(c,[[x-ex,y+ey],[x+ex,y+ey]],blend(D.colors.eyeColor[a.eyeColor],"#1c1530",.5),1.3);
      }
      c.restore();
    }
    if(a.glasses){
      c.save();c.translate(18.5+a.glassesHorizontal,-130+a.eyeVertical+a.glassesVertical);c.scale((1+a.glassesSize*.06)*(1+a.glassesWidth*.06),1+a.glassesSize*.06);c.translate(-18.5,130);
      for(const x of [5-(a.eyeSpacing-1)*3-a.eyeDistance,32+(a.eyeSpacing-1)*3+a.eyeDistance]){
        const gc=D.colors.glassesColor[a.glassesColor];
        if(a.glasses>=10){const t=a.glasses-10,rx=8+(t%5),ry=6+Math.floor(t/5)*3;ellipse(c,x,-130,rx,ry,t%2?"#27233ba0":"#ffffff25",gc);if(t%3===0)line(c,[[x-rx,-130-ry],[x+rx,-130-ry]],gc,3);}
        else if([2,5,6,9].includes(a.glasses))ellipse(c,x,-130,a.glasses===5?12:a.glasses===6?12:10,a.glasses===6?7:a.glasses===5?11:9,a.glasses===9?"#ffb9d430":"#ffffff25",gc);
        else {c.fillStyle=a.glasses===3?"#211d2b":"#ffffff15";c.strokeStyle=gc;c.lineWidth=a.glasses===4?1.5:3;c.fillRect(x-10,-138,a.glasses===7?22:20,a.glasses===7?12:16);c.strokeRect(x-10,-138,a.glasses===7?22:20,a.glasses===7?12:16);if(a.glasses===8)line(c,[[x-10,-138],[x+10,-138]],gc,5);}
      }
      line(c,[[15,-130],[22,-130]],D.colors.glassesColor[a.glassesColor],3);
      c.restore();
    }
    ellipse(c,-13,-116,7.5,3.5,"#e8677299",null);
    ellipse(c,39,-118,5.5,3,"#e8677299",null);
    if(a.faceDetail===1||a.faceDetail===7)ellipse(c,-13,-116,9,5,"#df718599",null);
    if(a.faceDetail===2)ellipse(c,-15,-113,2,2,"#b67469",null);
    if(a.faceDetail===3)line(c,[[-8,-119],[0,-117],[6,-119]],"#aa786e",1);
    if(a.faceDetail===5)line(c,[[30,-113],[34,-108],[31,-105]],"#aa786e",1);
    if(a.faceDetail===4){line(c,[[-10,-150],[0,-151],[10,-150]],"#aa786e",1);line(c,[[-7,-154],[0,-155],[7,-154]],"#aa786e",1);}
    if(a.faceDetail===6)for(const x of [-20,-15,-10])ellipse(c,x,-114,1,1,"#aa786e",null);
    c.save();c.translate(23+a.noseHorizontal,-118+a.noseVertical);c.scale(1+a.noseSize*.08,1+a.noseSize*.08);c.translate(-23,118);
    if(a.nose===1)ellipse(c,23,-118,1.8,1.4,"#b86f61",null);
    if(a.nose===2)ellipse(c,23,-118,3.5,2.3,"#d68e78",null);
    if(a.nose===3)ellipse(c,23,-118,1,1,"#915444",null);
    if(a.nose===4)shape(c,"#d68e78",p=>{p.moveTo(23,-123);p.lineTo(19,-116);p.lineTo(27,-116);},null);
    if(a.nose===5)line(c,[[24,-124],[21,-117],[25,-116]],"#a96759",1.6);
    if(a.nose===6){ellipse(c,23,-118,4,3,"#d68e78",null);ellipse(c,22,-119,1,1,"#ffe1c9",null);}
    if(a.nose===7)line(c,[[20,-117],[26,-117]],"#a96759",1.7);
    if(a.nose===8){ellipse(c,23,-118,3,2,"#d68e78",null);line(c,[[23,-124],[20,-119]],"#a96759",1.4);}
    if(a.nose>=9){const n=a.nose-9;ellipse(c,23,-118,1.5+(n%3),1.3+Math.floor(n/3),n%2?"#b86f61":"#d68e78",null);if(n>=3)line(c,[[21-n%2,-121-Math.floor(n/3)],[20,-118]],"#a96759",1.3);}
    c.restore();
    c.save();c.translate(21+a.mouthHorizontal,-112+a.mouthVertical);c.scale(1+a.mouthWidth*.08,1+a.mouthHeight*.08);c.translate(-21,112);
    const lip=D.colors.lipColor[a.lipColor];
    if(a.mouth>=12){const m=a.mouth-12,wide=4+(m%6),curve=Math.floor(m/6);if(curve===3)ellipse(c,21,-112,wide,2+(m%3),"#572b3b",lip);else {c.beginPath();c.moveTo(21-wide,-112);c.quadraticCurveTo(21,-112+(curve-1)*6,21+wide,-112);c.strokeStyle=lip;c.lineWidth=1.5+(m%2)*.8;c.stroke();}}
    else if(a.mouth===5||a.mouth===10)ellipse(c,21,-111,a.mouth===5?7:3,a.mouth===5?4:5,"#572b3b",lip);
    else if(a.mouth===6)line(c,[[19,-112],[23,-112]],lip,2);
    else if(a.mouth===7){shape(c,"#fff7e8",p=>{p.moveTo(12,-113);p.quadraticCurveTo(21,-109,31,-113);p.quadraticCurveTo(21,-101,12,-113);},lip);}
    else if(a.mouth===8)line(c,[[13,-112],[29,-112]],lip,2);
    else if(a.mouth===9)line(c,[[13,-112],[23,-109],[30,-114]],lip,2);
    else if(a.mouth===11){ellipse(c,21,-112,8,3,lip,null);line(c,[[15,-112],[27,-112]],"#f6bac2",1);}
    else {c.beginPath();c.moveTo(14,-112);c.quadraticCurveTo(22,a.mouth===4?-120:a.mouth===2?-116:a.mouth===1?-102:a.mouth===3?-99:a.eyes===2?-101:-107,29,-114);c.strokeStyle=lip;c.lineWidth=2;c.stroke();}
    c.save();c.translate(0,a.facialHairVertical);
    if(a.facialHair===1)line(c,[[15,-113],[21,-115],[27,-113]],hair,3);
    if(a.facialHair===2)ellipse(c,21,-103,6,3,hair,null);
    if(a.facialHair===3)line(c,[[11,-104],[20,-100],[30,-105]],blend(hair,"#fff1d9",.3),3);
    if(a.facialHair===4){line(c,[[3,-110],[9,-101],[21,-98],[33,-104]],hair,5);line(c,[[14,-114],[21,-115],[28,-114]],hair,3);}
    if(a.facialHair===5)line(c,[[11,-116],[16,-112],[21,-115],[27,-112],[32,-116]],hair,3);
    if(a.facialHair===6)shape(c,hair,p=>{p.moveTo(16,-104);p.lineTo(27,-104);p.lineTo(22,-94);},null);
    c.restore();
    c.restore();
    c.save();c.translate(a.markHorizontal,a.markVertical);
    if(a.mark===1)ellipse(c,-4,-117,1.8,1.8,"#62404a",null);
    if(a.mark===2)for(const x of [-15,-9,-3])ellipse(c,x,-119,1.4,1.4,"#a45d56",null);
    if(a.mark===3)line(c,[[-22,-126],[-12,-117]],"#a85360",2);
    if(a.mark===4)ellipse(c,9,-119,1.8,1.8,"#62404a",null);
    if(a.mark===5){line(c,[[-21,-120],[-10,-120]],"#a85360",2);line(c,[[-16,-124],[-15,-116]],"#a85360",1.5);}
    if(a.mark===6)line(c,[[-15,-121],[-13,-117],[-9,-117],[-12,-114],[-11,-110],[-15,-113],[-19,-110],[-18,-114],[-21,-117],[-17,-117],[-15,-121]],"#ad6c75",2);
    if(a.mark===7){ellipse(c,-16,-117,3,3,"#d56679",null);ellipse(c,-11,-117,3,3,"#d56679",null);shape(c,"#d56679",p=>{p.moveTo(-19,-116);p.lineTo(-8,-116);p.lineTo(-13.5,-109);},null);}
    if(a.mark===8){for(const x of [-15,-9,-3,34,38,42])ellipse(c,x,-119,1.4,1.4,"#a45d56",null);}
    c.restore();c.restore();
    }
    c.restore();
    c.save();c.translate(0,-96);c.scale(bodyScale,bodyScale);c.translate(0,96);
    // The near arm overlaps the torso; its resting glove stays behind the far glove.
    const fore=[2+extension*.80,-76-extension*.10-(guard?11:0)];
    const shoulder=[-18,-73],elbow=[-23+extension*.36,-57-extension*.07-(guard?3:0)];
    line(c,[shoulder,elbow,fore],outline,19);
    line(c,[shoulder,elbow,fore],a.outfit===2?skin:cloth,15);
    glove(c,fore[0],fore[1],11,g);
    c.restore();c.restore();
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
    if(faceZoom){const focus=f.image ? .76 : (96+39*(1+f.look.headSize*.07))/181;c.translate(canvas.width*.5,canvas.height*.48);c.scale(2.15,2.15);c.translate(-canvas.width*.49,-(canvas.height*.92-h*focus));}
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
    const normal=atk && (atk.key==="light"||atk.key==="heavy");
    const normalAge=normal?atk.age-atk.wind:0;
    const punch=normal?(normalAge<0?Math.max(0,1+normalAge/(atk.key==="heavy"?7:3)):Math.max(0,1-normalAge/(atk.key==="heavy"?9:5))):0;
    const hurtLean=f.stun?Math.min(.32,.08+Math.abs(f.knock||0)/1200):0;
    const lean=recoil?-.13-recoil*.30:flankDash?.24:normal?(normalAge<0?-(atk.key==="heavy"?.20:.07)*punch:(atk.key==="heavy"?.22:.10)*punch):active?.14:charge?-.11:evade?-.20:f.exhaustion?.22:f.stun?-hurtLean:followThrough*.14;
    const rushPulse=atk?.key==="rush" && active?1-Math.min(...atk.move.beats.map(beat=>Math.abs(atk.age-atk.wind-beat)))/4:1;
    const extend=normal?Math.max(24,atk.move.reach*.54+f.p.reach)*(normalAge<0?0:punch):['shot','bathwall','geyser'].includes(atk?.key)?0:active?Math.max(24,atk.move.reach*.54+f.p.reach)*(.30+.70*rushPulse):followThrough*57;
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
    const squash=f.exhaustion?.88:f.landing?.94:f.guard?.955:flankDash?.92:evade && f.dodgeType==="spot"?.91:1;
    const strike=normal?(normalAge>=0&&normalAge<=3?(atk.key==="heavy"?2:1):0):active?(atk.key==="heavy" || atk.key==="azure" && atk.age>=atk.wind+12?2:1):0;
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


