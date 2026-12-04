(function(D){
 "use strict";
 function draw(c,a,layer){
  if(!a.customHairEnabled||!Array.isArray(a.customHair))return;
  c.save();c.fillStyle=D.colors.hairColor[a.hairColor];c.strokeStyle='#281d38';c.lineWidth=1.5;c.lineJoin='round';
  for(const part of a.customHair){if(part.layer!==layer||part.points.length<3)continue;c.beginPath();c.moveTo(...part.points[0]);for(const point of part.points.slice(1))c.lineTo(...point);c.closePath();c.fill();c.stroke();}c.restore();
 }
 D.CustomHair={draw};
})(Dojo);

