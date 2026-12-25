import{giPlayCloth,giHemDrape,giInk,giLight,giCollarOperations,giFrontFromShoulders,paintGiRearNeckFabric,paintApprovedOperations,giLegFabric,giSleeveFabric,profileBattleArt,profileClothQuad,profileClothSegment,profileFacePlane,profileFaceDetails}from'./approved-body.js';
import{clipInferredFrontArm}from'./frontkick-inferred-depth.js';
import{paintBoundsContext}from'./four-trace-paint-bounds.js';
import{hairShape}from'./appearance.js';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,q)=>a+(b-a)*q,smooth=x=>{x=clamp(x);return x*x*(3-2*x)},pt=(x,y)=>({x,y}),lerp=(a,b,t)=>pt(mix(a.x,b.x,t),mix(a.y,b.y,t));
function redMix(color,alpha){const rgb=color.slice(1).match(/../g).map(v=>parseInt(v,16)),red=[255,38,56];return '#'+rgb.map((v,i)=>Math.round(mix(v,red[i],alpha)).toString(16).padStart(2,'0')).join('');}
/** Color compositing is performed inside the existing anatomical primitives,
 * before foreground limbs are painted. It is exactly a translucent red mix
 * of their opaque palette colors, preserving contours, detail and occlusion.
 * The leg mask is local to the receiving lead/support knee, not both legs. */
function damagePalette(c,P,flashes,target,knee=null){
 const flash=flashes?.find(f=>f.target===target);if(!flash)return P;
 const result=Object.fromEntries(Object.entries(P).map(([key,color])=>{
  if(typeof color!=='string'||!/^#[a-fA-F0-9]{6}$/.test(color))return[key,color];
  const tinted=redMix(color,flash.alpha);
  if(!knee)return [key,tinted];
  const gradient=c.createRadialGradient(knee.x,knee.y,3,knee.x,knee.y,15);
  gradient.addColorStop(0,tinted);gradient.addColorStop(1,color);return [key,gradient];
 }));
 if(knee&&P.outfit==='gi'&&profileBattleArt.has(c))result.giClothBase=P;
 return result;
}
function path(c,points,fill,stroke='#253039',width=.65){c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function line(c,a,b,color,w){c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke();}
function oval(c,x,y,rx,ry,color,angle=0){c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fillStyle=color;c.fill();}
function segment(c,a,b,r1,r2,color,light,shade,softCloth=false){let dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(len<.001){oval(c,a.x,a.y,Math.max(r1,r2),Math.max(r1,r2),color);return;}let nx=-dy/len,ny=dx/len;c.beginPath();c.moveTo(a.x+nx*r1,a.y+ny*r1);c.bezierCurveTo(a.x+dx*.38+nx*r1,a.y+dy*.38+ny*r1,b.x+nx*r2,b.y+ny*r2,b.x+nx*r2,b.y+ny*r2);c.quadraticCurveTo(b.x+dx/len*r2,b.y+dy/len*r2,b.x-nx*r2,b.y-ny*r2);c.bezierCurveTo(a.x+dx*.35-nx*r1,a.y+dy*.35-ny*r1,a.x-nx*r1,a.y-ny*r1,a.x-nx*r1,a.y-ny*r1);c.quadraticCurveTo(a.x-dx/len*r1,a.y-dy/len*r1,a.x+nx*r1,a.y+ny*r1);c.closePath();c.fillStyle=color;c.fill();c.strokeStyle='#2b3035';c.lineWidth=.55;c.stroke();if(!softCloth&&profileClothSegment(c,color,a.x,a.y,b.x,b.y,r1,r2))return;line(c,lerp(a,b,.2),lerp(a,b,.73),light,r2*.46);if(shade)line(c,pt(a.x-nx*r1*.6,a.y-ny*r1*.6),pt(b.x-nx*r2*.7,b.y-ny*r2*.7),shade,.6);}
function foot(c,p,angle,P,far,pivot=0,pointed=0,projection=1){c.save();c.translate(p.x,p.y);c.rotate(angle);const foreshorten=mix(1,-1,pivot);c.scale((foreshorten<0?-1:1)*Math.max(.24,Math.abs(foreshorten))*projection,1);if(pointed>.01){
 // A plantar-flexed bare foot, not the standing foot rotated into a spear.
 // Rounded heel, instep and toe pads remain attached to the actual IK ankle.
 c.beginPath();c.moveTo(-2,-2);c.bezierCurveTo(1,-2.1,3,-.9,5.2,-1.2);c.quadraticCurveTo(8.6,-1.4,9.15,-.1);c.quadraticCurveTo(9.7,.9,9.1,2);c.quadraticCurveTo(8.75,2.7,7.7,2.7);c.quadraticCurveTo(5.8,3.1,3.8,2.1);c.quadraticCurveTo(1.2,1.4,-.7,3.1);c.quadraticCurveTo(-3.5,3.8,-3.2,.9);c.quadraticCurveTo(-3.1,-.8,-2,-2);c.closePath();c.fillStyle=far?P.shade:P.skin;c.fill();c.strokeStyle='#253039';c.lineWidth=.55;c.stroke();line(c,pt(1,-.8),pt(6.5,-.1),P.light,.7);line(c,pt(7.4,.3),pt(7.7,1.5),P.shade,.45);
 }else{
 // Shared bare-foot silhouette: a broad toe pad and rounded front, not a triangular point.
 c.beginPath();c.moveTo(-3,-2);c.lineTo(1.8,-2);c.quadraticCurveTo(3.2,-1.2,4.4,-.55);c.quadraticCurveTo(6.5,-.05,8.2,-.05);c.quadraticCurveTo(9.65,.05,9.8,1.25);c.quadraticCurveTo(9.85,2.55,8.8,3);c.lineTo(-3.2,3);c.quadraticCurveTo(-4,2.8,-4,1.5);c.quadraticCurveTo(-4,-.9,-3,-2);c.closePath();c.fillStyle=far?P.shade:P.skin;c.fill();c.strokeStyle='#253039';c.lineWidth=.55;c.stroke();line(c,pt(3,1),pt(7.4,1.1),P.light,.7);line(c,pt(7.7,.8),pt(8,2.1),P.shade,.4);
 }c.restore();}

function hand(c,p,elbow,P,far){let a=Math.atan2(p.y-elbow.y,p.x-elbow.x);c.save();c.translate(p.x,p.y);c.rotate(a);path(c,[pt(-2,-2.7),pt(1.5,-3),pt(4,-1.8),pt(4,1.7),pt(1,3),pt(-2,2.2)],far?P.shade:P.skin);line(c,pt(1,-2),pt(1,1),P.shade,.5);c.restore();}
// Sidekick visual trial: keep the old outer profile, paint stitched
// fabric in the chest/hip frame, and bind the overlap to the two thigh roots.
// Seat and upper trousers share the same roots as the trouser legs. The
// jacket sits on top of a complete occlusion underdrawing, never on two cutouts.
function giSeatGeometry(o){
 const h=o.hip,p=o.points,b=o.chest;
 const L=lerp(h,b,.12),R=lerp(h,b,.12);
 const dist=Math.hypot(b.x-h.x,b.y-h.y)||1;
 const norm=pt(-(b.y-h.y)/dist,(b.x-h.x)/dist);
 L.x-=norm.x*5.7;L.y-=norm.y*5.7;
 R.x+=norm.x*5.7;R.y+=norm.y*5.7;
 const edges=[L,R,pt(h.x-3.6,h.y),pt(h.x+3.6,h.y)];
 for(const side of ['left','right']){
  const a=p[side+'Hip'],k=p[side+'Knee'];if(!a||!k)continue;
  const l=Math.hypot(k.x-a.x,k.y-a.y)||1, n=pt(-(k.y-a.y)/l,(k.x-a.x)/l);
  for(const [t,w] of [[.0,4.8],[.23,4.75]]){
   const q=lerp(a,k,t);edges.push(pt(q.x+n.x*w,q.y+n.y*w),pt(q.x-n.x*w,q.y-n.y*w));
  }
 }
 const sorted=edges.sort((a,b)=>a.x-b.x||a.y-b.y), upper=[],lower=[];
 const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
 for(const q of sorted){while(upper.length>=2&&cross(upper.at(-2),upper.at(-1),q)<=0)upper.pop();upper.push(q);}
 for(const q of sorted.slice().reverse()){while(lower.length>=2&&cross(lower.at(-2),lower.at(-1),q)<=0)lower.pop();lower.push(q);}
 return upper.slice(0,-1).concat(lower.slice(0,-1));
}
function giSeat(c,o,P){
 const hull=giSeatGeometry(o),h=o.hip;
 if(hull.length<3)return;
 const ink=giInk(P.bright),mid=P.cloth,lit=giLight(P.bright,P.cloth,.35);
 path(c,hull,P.bright,ink,.79);
 c.save();c.clip();
 const l=o.points.leftHip,r=o.points.rightHip;
 if(l&&r){
  const E=(x,y)=>pt(h.x+x,h.y+y);
  path(c,[E(-14,-1),E(-1,-4),lerp(l,r,.60),E(4.4,7.6),E(-1.5,19),E(-20,19)],mid,null);
  path(c,[E(9.3,-3),E(6,.8),E(1.7,9.6),E(13.1,8.1)],lit,null);
 }
 c.restore();
}
function sidekickGi(c,o,P){
 const a=o.hip,b=o.chest,X=b.x-a.x,Y=b.y-a.y,L=Math.hypot(X,Y);
 if(L<.1)return false;
 const turn=(1-Math.abs(o.bodyTurn||0)*.25)*(1-(o.spinWeight||0)*.45*(1-Math.abs(Math.cos(o.spinYaw||0))));
 const K=(x,t)=>pt(a.x+X*t-Y/L*x*turn,a.y+Y*t+X/L*x*turn);
 const Q=(z)=>z.map(([x,t])=>K(x-Math.sign(x)*Math.max(0,Math.abs(x)-6)*.19,t));
 const ink='#252534',base=P.bright,s1=P.cloth,s2=giLight(P.cloth,P.bright,.82),lit=giLight(base,s1,.5);
 const shell=Q([[-6.2,-.06],[-8.2,.27],[-8.2,.68],[-7.6,.94],[-5.7,1.01],[-2.6,1.08],[3.0,1.095],[7.2,1.03],[8.9,.89],[9.1,.66],[7.9,.33],[6.9,-.06]]);
 path(c,shell,base,ink,1.04);
 c.save();c.clip();
 path(c,Q([[-8,1],[-3.9,.88],[2.7,.78],[-1.6,.70],[-7.1,.78],[-3.5,.61],[1.2,.51],[-4.6,.49],[-7.0,.35],[-1.6,.33],[-4.4,.14],[2.4,.15],[-2.3,-.07],[-8.7,-.03],[-9,.76]]),s1,null);
 path(c,Q([[-7.7,.86],[-3.2,.77],[-6.6,.69],[-1.9,.63],[-7.3,.53],[-8.5,.38],[-8.7,.78]]),s2,null);
 path(c,Q([[2.5,1.05],[6.9,1.00],[8.5,.87],[7.1,.82],[4.5,.86],[3.3,.76],[6,.60],[4.6,.52],[1.0,.63]]),lit,null);
 path(c,Q([[8.9,.56],[6.3,.47],[2.0,.38],[6.2,.36],[4.6,.28],[2.5,.23],[7.5,.09],[1.5,.11],[1.1,-.08],[8.3,-.08]]),s1,null);
 path(c,Q([[-6.8,.18],[-2.7,.18],[-4.1,.10],[-3.4,-.04],[-7.7,-.04]]),s2,null);
 const front=giFrontFromShoulders(o.points.rightShoulder.x-o.points.leftShoulder.x)*Math.max(0,Math.min(1,o.weight??1));
 const collar=giCollarOperations((x,t)=>{const p=K(x*.5,t);return[p.x*2,p.y*2];},P,front);
 c.save();c.scale(.5,.5);paintApprovedOperations(c,collar);c.restore();
 c.restore();
 // Tapered free edges are keyed to the sliding front/back thigh roots.
 const right=o.points.rightHip,left=o.points.leftHip;
 const axle=right&&left?lerp(right,left,.5):a;
 const d=pt(Math.max(-3,Math.min(3,(axle.x-a.x)*.75)),Math.max(-2,Math.min(2,(axle.y-a.y)*.6)));
 const H=(x,y,w=1)=>pt(a.x+x-Math.sign(x)*Math.max(0,Math.abs(x)-7.2)*.25+d.x*w,a.y+y+d.y*w);
 const hem=[H(-6.5,-2.5,0),H(6.7,-2.4,0),H(8.2,2,.65),H(8.6,5.6),H(5.8,7.2),H(.2,6.1),H(-2,7.7),H(-8.8,6.1),H(-8.6,2,.60)];
 path(c,hem,base,ink,.94);
 path(c,[H(-8.3,2),H(-6.6,-2),H(-2.2,-1.4),H(-4.9,3.2),H(-3.7,4.8),H(-2.1,7.3),H(-8.2,5.9)],s1,null);
 path(c,[H(1.5,-.8),H(5.9,-1.6),H(7.4,1.6),H(7.7,4.7),H(5.7,6.4),H(1.3,5.7),H(4.4,4.1),H(2,3.6),H(4.7,1.1)],s1,null);
 path(c,[H(-3,1.8),H(-.2,-1.6),H(2.6,-.9),H(1,1.5),H(-2.6,5.7),H(-3.6,4.5)],lit,null);
 const belt=P.accent||P.wrap;
 path(c,[H(-7.2,-3,0),H(7.15,-2.8,0),H(7.2,-.75,0),H(-7,-.98,0)],belt,ink,.55);
 line(c,H(-6.6,-2.65,0),H(6.5,-2.43,0),giLight(belt,s1,.15),.54);
 return true;
}
function torso(c,o,P,outfit=P){const h=o.hip,s=o.chest,dx=s.x-h.x,dy=s.y-h.y,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l;const turn=o.bodyTurn||0,spin=o.spinWeight||0,yaw=o.spinYaw||0,back=spin>.5&&Math.cos(yaw)<-.2,width=(1-Math.abs(turn)*.25)*mix(1,.55+.45*Math.abs(Math.cos(yaw)),spin);const at=(p,w)=>pt(p.x+nx*w*width,p.y+ny*w*width);path(c,[at(s,-7),pt(s.x-3,s.y-3),at(s,1.2),at(lerp(s,h,.03),6.4),at(lerp(s,h,.09),8.5),at(lerp(s,h,.18),9),at(lerp(s,h,.32),9),at(h,6),pt(h.x,h.y+5),at(h,-6),at(lerp(s,h,.3),-8)],P.outfit&&P.outfit!=='shorts'?P.bright:P.skin);if(P.outfit&&P.outfit!=='shorts')profileClothSegment(c,P.bright,s.x,s.y,h.x,h.y,8*width,6*width);const side=mix(mix(-1,1,clamp(turn)),-Math.cos(yaw),spin);path(c,[at(s,7*side),at(lerp(s,h,.5),6*side),at(h,6*side),at(h,side),at(lerp(s,h,.55),2*side),at(s,2*side)],P.outfit&&P.outfit!=='shorts'?P.cloth:P.shade,null);if(P.outfit&&P.outfit!=='shorts'){line(c,pt(s.x-4,s.y),pt(s.x+1,s.y+7),P.cloth,1.5);line(c,pt(s.x+5,s.y),pt(s.x+1,s.y+7),P.cloth,1.5);}else if(back){line(c,pt(s.x,s.y+4),pt(h.x,h.y-8),P.shade,.7);line(c,pt(s.x-5,s.y+5),pt(s.x-2,s.y+12),P.shade,.65);line(c,pt(s.x+5,s.y+5),pt(s.x+2,s.y+12),P.shade,.65);}else{line(c,pt(s.x+2,s.y+7),pt(s.x+6,s.y+8),P.shade,.7);line(c,pt(s.x+2,s.y+8),pt(h.x+2,h.y-9),'#b37a58',.6);line(c,lerp(pt(h.x+2,h.y-8),at(lerp(s,h,.78),.5),o.shoulderFit||0),lerp(pt(h.x+5,h.y-7),at(lerp(s,h,.81),2.5),o.shoulderFit||0),P.shade,.5);}/* Rounded pelvis cloth replaces the detached rectangular overlay; pose and leg attachments stay intact. */path(c,[[-7,-3],[7,-3],[7.7,-1.5],[8,.4],[7.4,2.9],[5.5,5.1],[2,6],[-1,6],[-4.8,5.5],[-7.3,3.7],[-8,1.1],[-7.8,-1.2]].map(([x,y])=>pt(h.x+x,h.y+y)),outfit.bright,null);path(c,[[-7,-3],[-5.6,-2.3],[-5.2,1.1],[-3.4,5.9],[-4.8,5.5],[-7.3,3.7],[-8,1.1],[-7.8,-1.2]].map(([x,y])=>pt(h.x+x,h.y+y)),outfit.cloth,null);line(c,pt(h.x-7,h.y-2),pt(h.x+7,h.y-2),outfit.accent||outfit.wrap,2);if(!back)line(c,pt(h.x+2-5*turn,h.y-1),pt(h.x+3-5*turn,h.y+5),outfit.wrap,1);}
function tailoredHand(c,p,w,P,far){
 const angle=Math.atan2(p.y-w.y,p.x-w.x),base=far?P.shade:P.skin;
 c.save();c.translate(p.x,p.y);c.rotate(angle);
 c.beginPath();c.moveTo(-2.7,-2.2);c.quadraticCurveTo(-1.0,-3.4,.7,-3.2);
 c.lineTo(2,-3.1);c.quadraticCurveTo(3.7,-2.9,4.1,-1.3);
 c.lineTo(4,.95);c.quadraticCurveTo(3.5,2.6,1.4,2.85);
 c.quadraticCurveTo(-.1,3.3,-2.8,1.98);c.closePath();
 c.fillStyle=base;c.fill();c.strokeStyle='#252430';c.lineWidth=.83;c.stroke();c.clip();
 path(c,[pt(-2.8,-2.1),pt(-.7,-2.8),pt(2.9,-2.35),pt(2.5,-1.5),pt(.2,-1),pt(-.9,.8),pt(-2.9,.35)],far?P.skin:P.light,null);
 path(c,[pt(-2.4,1.2),pt(-.8,1),pt(.4,2),pt(2.2,1.86),pt(3.9,1.03),pt(3.4,2.75),pt(1,3.1),pt(-2.7,2.0)],P.shade,null);
 line(c,pt(1,-1.3),pt(2.1,1.7),P.shade,.54);
 c.restore();
}
function inkFace(c,P){
 const F=(xy,col)=>path(c,xy.map(q=>pt(...q)),col,null);
 F([[-4.9,-4],[-2.0,-3.9],[-1.4,-.7],[-1.6,5.0],[1.2,6.9],[4.6,6.0],[1,7.3],[-2.8,5.9],[-4.6,2.4]],P.shade);
 F([[.1,-3.7],[4.6,-3.1],[4.6,-.7],[2.25,.1],[.55,2.5],[-.8,2.9],[-.72,-.4]],P.light);
 F([[2.65,.55],[4.7,.05],[6.4,1.94],[4.7,2.7],[2.5,2.49]],P.light);
 F([[.15,3.35],[2.7,2.6],[4.5,3.05],[3.7,3.9],[1.6,4.5]],P.shade);
 F([[1.1,5.04],[3.1,4.85],[4.7,4.85],[4.5,5.65],[2.05,6.28]],P.light);
 F([[-3.93,-.3],[-3.17,-1.3],[-1.9,-.8],[-1.72,.73],[-2.73,2.26],[-3.87,1.45]],P.skin);
 line(c,pt(-3.05,-.05),pt(-2.72,1.23),P.shade,.5);
 F([[1.22,-1.48],[4.12,-2.1],[4.72,-1.58],[3.84,-1.18],[1.25,-.84]],'#242431');
 F([[1.53,-.53],[4.27,-.87],[4.42,-.23],[2.04,.25]],'#f9efe1');
 F([[3.17,-.70],[3.88,-.75],[3.92,-.13],[3.13,.04]],'#222432');
 line(c,pt(3.62,2.47),pt(5.22,2.70),P.shade,.45);
 line(c,pt(2.8,4.25),pt(4.82,4.05),'#413036',.48);
}
function head(c,h,s,P,turn,spinYaw=0,spinWeight=0,giFront=1){const lo=pt(s.x,s.y+1),hi=pt(h.x-1,h.y+5);segment(c,lo,hi,3.1,2.8,P.skin,P.light);if(P.outfit==='gi'&&profileBattleArt.has(c))paintGiRearNeckFabric(c,lo,hi,P,giFront);c.save();c.translate(h.x,h.y);if(spinWeight>.5&&Math.cos(spinYaw)<-.25){path(c,[pt(-5,-5),pt(0,-8),pt(5,-5),pt(6,2),pt(3,7),pt(-3,7),pt(-6,2)],P.skin);path(c,[pt(-6,2),pt(-6,-3),pt(-3,-7),pt(2,-8),pt(6,-4),pt(6,3),pt(3,5),pt(0,3),pt(-3,5)],P.hair);line(c,pt(-3,6),pt(3,6),P.shade,.7);c.restore();return;}const reviewLeft=spinWeight>.5?Math.sin(spinYaw)>.3:turn>1.4;if(reviewLeft)c.scale(-1,1);c.rotate(Number.isFinite(P.reviewHeadRoll)?P.reviewHeadRoll*(reviewLeft?-1:1):Math.atan2(s.x-h.x,Math.abs(s.y-h.y))*.25);path(c,[pt(-5,-6),pt(1,-7),pt(5,-4),pt(5,0),pt(7,2),pt(5,3),pt(5,6),pt(1,8),pt(-3,6),pt(-5,2)],P.skin);if(P.sideArt)inkFace(c,P);else profileFacePlane(c,P);path(c,(hairShape(P.hairStyle)||[[-5,2],[-6,-2],[-5,-6],[-1,-8],[3,-7],[5,-4],[1,-4],[-1,-2],[-3,-2],[-3,2]]).map(p=>pt(...p)),P.hair);if(P.sideArt){const hairLight=giLight(P.hair,'#080d16',1.25);line(c,pt(-4.78,-3.6),pt(-2.8,-6.15),hairLight,.7);line(c,pt(-2.37,-6.38),pt(1.9,-6.2),hairLight,.83);line(c,pt(-4.45,-1.25),pt(-3.63,-2.25),hairLight,.62);}else if(!profileFaceDetails(c,P)){oval(c,-2,1,1.5,2,P.light);line(c,pt(2,-1),pt(4,-.6),'#343036',.8);line(c,pt(3,4),pt(5,4),P.shade,.6);line(c,pt(0,6),pt(3,6),P.shade,.7);}c.restore();}
function spinHead(c,o,P){
 if(o.headView!=='front'){
  const yaw=o.headView.includes('back')?Math.PI:o.headView.includes('left')?Math.PI/2:0;
  return head(c,o.head,o.chest,P,0,yaw,o.weight,giFrontFromShoulders(o.points.rightShoulder.x-o.points.leftShoulder.x)*Math.max(0,Math.min(1,o.weight??1)));
 }
 const h=o.head,s=o.chest;segment(c,pt(s.x,s.y+1),pt(h.x,h.y+5),3.1,2.8,P.skin,P.light);c.save();c.translate(h.x,h.y);if(o.koSurface)c.rotate(o.referenceHeadRoll||0);
 path(c,[pt(-5,-5),pt(0,-7),pt(5,-5),pt(6,1),pt(4,6),pt(0,8),pt(-4,6),pt(-6,1)],P.skin);
 path(c,[pt(-6,2),pt(-6,-3),pt(-3,-7),pt(1,-8),pt(5,-5),pt(6,1),pt(3,-3),pt(0,-2),pt(-3,-3),pt(-3,2)],P.hair);
 line(c,pt(-3,-.5),pt(-1,-.4),'#343036',.8);line(c,pt(1,-.4),pt(3,-.5),'#343036',.8);line(c,pt(0,0),pt(1,3),P.shade,.6);line(c,pt(-1,5),pt(2,5),P.shade,.6);c.restore();
}
/** Continuous display projection, including edge-on support-foot pivots.
 * The raw heel/toe/ankle tracks are unchanged. A signed instep vector replaces
 * binary sole reflection; a foreshortened foot retains a rounded volume. */
export function spinFootProjection(ankle,heel,toe){
 const dx=toe.x-heel.x,dy=toe.y-heel.y,len=Math.hypot(dx,dy),mid=lerp(heel,toe,.5),axis=len>1e-7?pt(dx/len,dy/len):pt(1,0);
 let normal=pt(-axis.y,axis.x);if(normal.x*(mid.x-ankle.x)+normal.y*(mid.y-ankle.y)<0)normal=pt(-normal.x,-normal.y);
 const height=Math.abs(normal.x*(mid.x-ankle.x)+normal.y*(mid.y-ankle.y));
 // Canonical bare-foot length10.9 from the existing approved body; use the
 // same scale on both art axes, so uncertain source points cannot make a needle.
 const scale=Math.min(len,10.9)/14,ux=axis.x*scale,uy=axis.y*scale,vx=normal.x*scale,vy=normal.y*scale;
 let x=ankle.x+normal.x*(height-3*scale),y=ankle.y+normal.y*(height-3*scale);
 let h=pt(x-4*ux+3*vx,y-4*uy+3*vy),t=pt(x+10*ux+3*vx,y+10*uy+3*vy);
 const oldHalf=Math.min(len,16)/2,oldSoleBottom=Math.max(mid.y-oldHalf*axis.y,mid.y+oldHalf*axis.y),solePlacementY=oldSoleBottom-Math.max(h.y,t.y);
 y+=solePlacementY;h.y+=solePlacementY;t.y+=solePlacementY;
 return {ux,uy,vx,vy,x,y,heel:h,toe:t,roundness:1-smooth(Math.min(len/7,height/2.3)),
  drawingFit:{inputHeelToeLength:len,inputNormalHeight:height,canonicalMaximumHeelToeLength:10.9,uniformScale:scale,solePlacementY,axisFromInput:true,posePointsUnchanged:true}};
}
function spinFoot(c,p,side,P,far,orientation=null,floorY=0){
 const ankle=p[side+'Ankle'],heel=p[side+'Heel'],toe=p[side+'Toe'];if(!ankle)return;
 if(heel&&toe){
  const override=side==='right'&&orientation?.farSupportArt||side==='left'&&orientation?.art,f=override?{...override}:spinFootProjection(ankle,heel,toe);
  // Review-only: the extended kicking foot shows its instep downward.
  // Keep its longitudinal axis, length, volume and ankle attachment unchanged.
  // The source ankle/sole offsets cannot determine the visible face of a foot.
  if(!override&&side==='left'&&orientation?.reverseAxis){f.ux=-f.ux;f.uy=-f.uy;f.heel=pt(f.x-4*f.ux+3*f.vx,f.y-4*f.uy+3*f.vy);f.toe=pt(f.x+10*f.ux+3*f.vx,f.y+10*f.uy+3*f.vy);}
  if(!override&&side==='left'&&orientation?.instepDown){const nx=-f.uy,ny=f.ux;if(f.vx*nx+f.vy*ny<0){f.vx=-f.vx;f.vy=-f.vy;f.heel=pt(f.x-4*f.ux+3*f.vx,f.y-4*f.uy+3*f.vy);f.toe=pt(f.x+10*f.ux+3*f.vx,f.y+10*f.uy+3*f.vy);}}

  const calibrated=calibrateFootArt(ankle,f,P,far,floorY);
  paintResolvedFoot(c,ankle,calibrated.art,P,far);

 }else if(toe){segment(c,ankle,toe,2.3,1.8,far?P.shade:P.skin,P.light,P.shade);}
 else { // Only the ankle/heel envelope is visible; do not invent a toe direction.
  oval(c,ankle.x,ankle.y,2.7,2.1,far?P.shade:P.skin);oval(c,ankle.x-.5,ankle.y-.5,1.3,.8,P.light);
 }
}

// The foot skin is registered to the floor without changing a joint or the
// affine foot shape. Its ankle-to-instep connector remains pinned to the ankle.
function paintResolvedFoot(c,ankle,f,P,far){
  // The ankle-to-instep attachment is anatomical, not a fading projection
  // accent. At idle this lies entirely inside the original foot artwork.
  segment(c,ankle,pt(f.x,f.y),1.8,1.8,far?P.shade:P.skin,P.light,P.shade);
  if(f.roundness>.001){c.save();c.globalAlpha*=f.roundness;segment(c,pt(f.x,f.y),lerp(f.heel,f.toe,.45),2,1.8,far?P.shade:P.skin,P.light,P.shade);segment(c,f.heel,f.toe,2,1.7,far?P.shade:P.skin,P.light,P.shade);c.restore();}
  if(Math.abs(f.ux*f.vy-f.uy*f.vx)>1e-7){c.save();c.transform(f.ux,f.uy,f.vx,f.vy,f.x,f.y);foot(c,pt(0,0),0,P,far);c.restore();}
}
function resolvedFootBounds(ankle,art,P,far){const b=paintBoundsContext();paintResolvedFoot(b.context,ankle,art,P,far);return b.result();}
function shiftedFootArt(f,lift){return{...f,y:f.y-lift,heel:pt(f.heel.x,f.heel.y-lift),toe:pt(f.toe.x,f.toe.y-lift)};}
// Canvas coverage can extend a fraction of a pixel past the analytic stroke.
// A 1/3 draw-unit sole clearance (one pixel at product 3x) keeps alpha>0
// pixels above the floor. It is applied only to feet within this ground band.
const FOOT_GROUND_CLEARANCE=1/3;
function calibrateFootArt(ankle,art,P,far,floorY=0){
 const targetY=floorY-FOOT_GROUND_CLEARANCE;
 const before=resolvedFootBounds(ankle,art,P,far);let lift=Math.max(0,before.maxY-targetY);
 if(!lift)return{art,lift:0,before,after:before,remaining:Math.max(0,before.maxY-targetY)};
 let next=shiftedFootArt(art,lift),after=resolvedFootBounds(ankle,next,P,far);
 // The connector rotates around its fixed ankle as the instep moves. Bounded
 // refinement accounts for that painted cap, never scales a foot or a bone.
 for(let n=0;n<3&&after.maxY>targetY+1e-9;n++){
  const more=after.maxY-targetY;lift+=more;next=shiftedFootArt(art,lift);after=resolvedFootBounds(ankle,next,P,far);
 }
 return{art:next,lift,before,after,remaining:Math.max(0,after.maxY-floorY)};
}
// Read-only telemetry uses the same resolved artwork as the source painter.
export function fourTraceFootRegistration(rig,side,palette){
 const p=rig.points,ankle=p[side+'Ankle'],key=side==='left'?'art':'farSupportArt',orientation=rig.reviewFootOrientation;
 const override=orientation?.[key],art=override?{...override}:spinFootProjection(ankle,p[side+'Heel'],p[side+'Toe']);
 if(!override&&side==='left'&&orientation?.reverseAxis){art.ux=-art.ux;art.uy=-art.uy;art.heel=pt(art.x-4*art.ux+3*art.vx,art.y-4*art.uy+3*art.vy);art.toe=pt(art.x+10*art.ux+3*art.vx,art.y+10*art.uy+3*art.vy);}
 if(!override&&side==='left'&&orientation?.instepDown&&art.vx*(-art.uy)+art.vy*art.ux<0){art.vx=-art.vx;art.vy=-art.vy;art.heel=pt(art.x-4*art.ux+3*art.vx,art.y-4*art.uy+3*art.vy);art.toe=pt(art.x+10*art.ux+3*art.vx,art.y+10*art.uy+3*art.vy);}
 const far=rig.partOrder.indexOf(side+'Thigh')<rig.partOrder.indexOf((side==='left'?'right':'left')+'Thigh');
 return calibrateFootArt(ankle,art,palette,far,-(rig.koFloorRegistration?.entryProxyLift||0));
}

// Review only. The far/support chain is drawn as one sagittal-plane limb.
// This is an inferred 2D retarget, not a recovered 3D reconstruction.
function supportLegAligned(c,o,P,sideArt=false){
 const fabric=P.outfit==='gi'&&profileBattleArt.has(c)?giLegFabric(P,true):null;
 const H=o.points.rightHip,K=o.points.rightKnee,A=o.points.rightAnkle;
 if(giPlayCloth(c,o.points,'right','wholeLeg',P,true,null,false,sideArt)){
  segment(c,lerp(K,A,.88),A,2.3,2.1,P.wrap,'#fff5de');return;
 }
 const n=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);return {x:-dy/l,y:dx/l}};
 const nh=n(H,K),na=n(K,A),nk0={x:nh.x+na.x,y:nh.y+na.y},nl=Math.hypot(nk0.x,nk0.y),nk={x:nk0.x/nl,y:nk0.y/nl};
 const at=(p,v,r)=>({x:p.x+v.x*r,y:p.y+v.y*r});
 const hp=at(H,nh,5.5),kp=at(K,nk,3.5),ap=at(A,na,2.1),hm=at(H,nh,-5.5),km=at(K,nk,-3.5),am=at(A,na,-2.1);
 c.beginPath();c.moveTo(hp.x,hp.y);c.bezierCurveTo(hp.x,hp.y+4,kp.x,kp.y-4,kp.x,kp.y);c.bezierCurveTo(kp.x,kp.y+4,ap.x,ap.y-4,ap.x,ap.y);c.quadraticCurveTo(A.x,A.y+2,am.x,am.y);c.bezierCurveTo(am.x,am.y-4,km.x,km.y+4,km.x,km.y);c.bezierCurveTo(km.x,km.y-4,hm.x,hm.y+4,hm.x,hm.y);c.quadraticCurveTo(H.x,H.y-4,hp.x,hp.y);c.closePath();c.fillStyle=fabric?fabric[0]:P.shade;c.fill();c.strokeStyle='#2b3035';c.lineWidth=.55;c.stroke();
 // Continuous center-plane shading follows the actual bent chain, without assuming screen+x is anatomical front.
 const frontH={...H},frontK={...K},frontA={...A};
 line(c,lerp(frontH,frontK,.52),frontK,fabric?fabric[2]:P.skin,1.25);oval(c,frontK.x,frontK.y,1.55,2.15,fabric?fabric[2]:P.skin,.04);
 line(c,lerp(frontK,frontA,.13),lerp(frontK,frontA,.77),fabric?fabric[2]:P.skin,1.05);
 // Existing shorts and ankle wrap dimensions are retained.
 segment(c,H,lerp(H,K,.53),6,5.1,P.cloth,P.cloth);
 segment(c,lerp(K,A,.88),A,2.3,2.1,P.wrap,'#fff5de');
}

// A/C private tailoring study: one contour per garment/depth layer, no
// internal outline at a bend. All anchors come from the unmodified pose.
const giStudy='A';
function paintTailoredGi(c,o,P,flash){
 const p=o.points,order=o.partOrder,classic=giStudy==='A';
 const isFar=(side,kind)=>order.indexOf(side+kind)<order.indexOf((side==='left'?'right':'left')+kind);
 const turn=giFrontFromShoulders(p.rightShoulder.x-p.leftShoulder.x)*Math.max(0,Math.min(1,o.weight??1));
 const ink=classic?giInk(P.cloth):'#202432', outline=classic?.83:1.53;
 const skinFlash=damagePalette(c,P,flash,'body');
 const cloth=(far,body=false)=>{
  const a=body?skinFlash:P,light=a.bright,base=far?giBlend(a.bright,a.cloth,classic?.37:.53):a.bright;
  return {base,mid:giBlend(base,a.cloth,classic?.81:.92),deep:giBlend(a.cloth,ink,classic?.29:.49),light:giLight(light,a.cloth,classic?.25:.47)};
 };
 function flat(ctx,z,fill){path(ctx,z,fill,null);}
 function subpath(pth,z){
  // Normalize winding so overlapping regions are one continuous silhouette.
  const w=z.reduce((s,a,i)=>{const b=z[(i+1)%z.length];return s+a.x*b.y-a.y*b.x;},0);
  const q=w<0?z.slice().reverse():z;
  pth.moveTo(q[0].x,q[0].y);for(const v of q.slice(1))pth.lineTo(v.x,v.y);pth.closePath();
 }
 function garment(zones,pal,detail){
  const shape=new Path2D();zones.forEach(z=>subpath(shape,z));
  c.save();c.lineJoin=classic?'round':'bevel';c.strokeStyle=ink;c.lineWidth=outline;c.stroke(shape);
  c.fillStyle=pal.base;c.fill(shape);c.clip(shape);detail(pal);c.restore();
 }
 const frame=(a,b)=>{
  const l=Math.hypot(b.x-a.x,b.y-a.y)||1, nx=-(b.y-a.y)/l,ny=(b.x-a.x)/l;
  return (t,w)=>pt(mix(a.x,b.x,t)+nx*w,mix(a.y,b.y,t)+ny*w);
 };
 function shell(a,b,r0,r1,spread=0){
  const F=frame(a,b),s=r1+spread;
  return [F(-.085,-r0*.78),F(.13,-r0),F(.48,-mix(r0,r1,.39)),F(.79,-s*.9),F(1.014,-s),F(1.025,s),F(.71,s*.92),F(.31,mix(r0,r1,.31)),F(.09,r0),F(-.085,r0*.78)];
 }
 function chain(side,leg,far){
  const [a,b,d]=(leg?['Hip','Knee','Ankle']:['Shoulder','Elbow','Wrist']).map(k=>p[side+k]);
  if(!a||!b||!d)return null;
  const end=lerp(b,d,leg?.97:.91);
  const r=leg?[6.25,4.6,3.45]:[5.15,3.77,2.68];
  const F=frame(a,b),G=frame(b,end);
  const regions=[shell(a,b,r[0],r[1]),shell(b,end,r[1],r[2],.23)];
  if(!leg){
   regions[0]=[F(-.12,-r[0]*.66),F(.02,-r[0]*.96),F(.25,-r[0]),F(.66,-r[1]*.92),F(1.014,-r[1]),F(1.025,r[1]),F(.66,r[1]*.96),F(.20,r[0]),F(.01,r[0]*.91),F(-.12,r[0]*.67)];
  }
  // A bevel at the outer hinge, with a smaller inner bevel for a folded sleeve.
   // Use a joint disk polygon rather than joining reversed offsets at tight bends.
  const ring=Array.from({length:8},(_,i)=>pt(b.x+Math.cos(i*Math.PI/4)*r[1],b.y+Math.sin(i*Math.PI/4)*r[1]));
  return {a,b,d,end,F,G,regions:[...regions,ring],r,far,leg};
 }
 const legL=chain('left',true,isFar('left','Thigh')),legR=chain('right',true,isFar('right','Thigh'));
 const armL=chain('left',false,isFar('left','UpperArm')),armR=chain('right',false,isFar('right','UpperArm'));
 function faces(T,C){
  const {F,G,r,leg}=T, [u,v,w]=r;
  const fold=(f,coords,color)=>flat(c,coords.map(([t,z])=>f(t,z)),color);
  fold(F,[[-.09,-u],[.14,-u],[.42,-u*.55],[.79,-v*.39],[1.05,-v*.73],[1.2,-v*1.4],[-.15,-u*1.4]],C.mid);
  fold(G,[[-.21,-v*.8],[.33,-v*.53],[.72,-w*.68],[1.1,-w*.31],[1.14,-w*1.4],[-.25,-v*1.6]],C.mid);
  fold(F,[[.12,u*.79],[.30,u*.57],[.62,v*.27],[.81,v*.04],[.54,-v*.09],[.29,u*.23]],C.light);
  fold(F,[[.05,-u*.72],[.23,-u*.56],[.48,-v*.18],[.44,-v*.59],[.31,-u*.54],[.08,-u*.87]],C.deep);
  fold(F,[[.41,v*.94],[.64,v*.64],[.84,v*.32],[.67,v*.63],[.58,v*.99]],C.mid);
  fold(G,[[.24,v*.53],[.53,v*.43],[.95,w*.58],[.84,w*.11],[.61,-w*.06],[.43,v*.04]],C.light);
  // The tension faces are anchored across the fold, not stacked as parallel strips.
  fold(G,[[-.10,-v*.8],[.18,-v*.23],[.41,v*.4],[.19,v*.16],[-.12,v*.48],[-.04,-v*.27]],classic?C.mid:C.deep);
  fold(F,[[.66,-v*.9],[.77,-v*.49],[.99,-v*.2],[.92,-v*.62],[.86,-v*.95]],C.deep);
  fold(G,[[.87,-w*1.1],[1.08,-w*1.2],[1.08,w*1.22],[.92,w*1.12],[.97,-w*.38]],C.deep);
  fold(G,[[.89,-w*.82],[.97,-w*.91],[.98,w*.9],[.93,w*.92]],C.light);
 }
 function ends(T,side){
  if(!T)return;
  const {b,d,leg,far}=T;
  if(leg){
   segment(c,lerp(b,d,.91),d,2.3,2.1,P.wrap,'#fff5de');
   spinFoot(c,p,side,P,far,o.reviewFootOrientation,-(o.koFloorRegistration?.entryProxyLift||0));
  }else{
   segment(c,lerp(b,d,.79),d,2.3,2.2,P.wrap,'#fff5de');
   const z=p[side+'Hand'];if(z){if(Math.hypot(z.x-d.x,z.y-d.y)>.1)segment(c,d,z,1.8,2.2,far?P.shade:P.skin,P.light,P.shade);tailoredHand(c,z,Math.hypot(z.x-d.x,z.y-d.y)>.1?d:b,P,far);}
  }
 }
 const farLeg=legL?.far?legL:legR,nearLeg=legL?.far?legR:legL;
 const farArm=armL?.far?armL:armR,nearArm=armL?.far?armR:armL;
 const side=(x,l)=>x===l?'left':'right';
 const G=frame(o.hip,o.chest),Q=z=>z.map(([t,w])=>G(t,w));
 if(![farLeg,nearLeg,farArm,nearArm].every(Boolean))return false;
 const legSeat=giSeatGeometry(o);
 if(legSeat.length<3)return false;
 ends(farLeg,side(farLeg,legL));
 garment([...farLeg.regions,...nearLeg.regions,legSeat],cloth(false),()=>{
  c.save();const k=new Path2D();farLeg.regions.forEach(z=>subpath(k,z));c.clip(k);
  flat(c,[pt(-2000,-2000),pt(2000,-2000),pt(2000,2000),pt(-2000,2000)],cloth(true).base);faces(farLeg,cloth(true));c.restore();
  c.save();const v=new Path2D();nearLeg.regions.forEach(z=>subpath(v,z));c.fillStyle=cloth(false).base;c.fill(v);c.clip(v);faces(nearLeg,cloth(false));c.restore();
  // An interior crotch fold, not a transparent slot or a black cutout.
  const C=cloth(false);flat(c,[G(-.13,-4.35),G(-.03,1.1),lerp(nearLeg.a,nearLeg.b,.24),G(-.35,.85),G(-.31,-2.85)],C.mid);
 });
 ends(nearLeg,side(nearLeg,legL));
 garment(farArm.regions,cloth(true),()=>faces(farArm,cloth(true)));ends(farArm,side(farArm,armL));
 const torso=Q([[-.09,-7.0],[.21,-8.0],[.60,-8.6],[.87,-8.4],[1.02,-6.2],[1.085,-2.8],[1.092,2.7],[1.012,7.1],[.88,9.15],[.56,8.8],[.24,7.44],[-.10,7.2]]);
 const hem=Q([[.12,-7.2],[.12,7.2],[-.04,8.15],[-.245,9.3],[-.305,5.7],[-.235,.8],[-.35,-2.45],[-.24,-8.65]]);
 garment([torso,hem,...nearArm.regions],cloth(false,true),C=>{
  flat(c,Q([[1.075,-6.75],[.91,-4.0],[.65,-4.2],[.52,-1.3],[.34,-5.3],[.04,-4.3],[-.21,-2.7],[-.37,-5.2],[-.36,-10],[1.08,-10]]),C.mid);
  flat(c,Q([[.79,-8.4],[.62,-6.1],[.56,-3.2],[.46,-6.5],[.48,-9.2]]),C.deep);
  flat(c,Q([[.57,-3.1],[.43,-.4],[.25,-2.6],[.30,-6.0],[.21,-3.7],[.09,-3.1],[.10,-1.25],[.42,1.15]]),C.mid);
  flat(c,Q([[.80,7.6],[.73,5.8],[.63,4.25],[.61,2],[.55,4.5],[.65,7.9]]),C.mid);
  flat(c,Q([[.95,-1.25],[1.025,3.15],[.94,6.7],[.80,4.02],[.70,2.5],[.82,2.35]]),C.light);
  flat(c,Q([[.60,9.5],[.50,6.4],[.34,2.32],[.36,6.0],[.22,5.2],[.08,7.6],[.16,10.5]]),C.mid);
  flat(c,Q([[-.018,-6.7],[-.16,-6.9],[-.30,-5.5],[-.34,-2.1],[-.19,-4.0],[.01,-4.9]]),C.deep);
  flat(c,Q([[-.015,4.8],[-.19,4.0],[-.26,6.5],[-.20,9.2],[.01,7.5]]),C.mid);
  const color=P.accent||P.wrap;
  flat(c,Q([[.08,-7.6],[.10,7.55],[.008,8.0],[-.02,-7.75]]),ink);
  flat(c,Q([[.07,-7.44],[.084,7.48],[.024,7.7],[.006,-7.53]]),color);
  flat(c,Q([[.063,-6.5],[.074,6.3],[.056,6.33],[.043,-6.31]]),giLight(color,C.deep,.18));
  const t0=Math.max(0,Math.min(1,(turn-.24)/.40)),open=t0*t0*(3-2*t0);
  if(open>0){
   const V=z=>Q(z.map(([t,x])=>[open===1?t:1.046+(t-1.046)*open,x]));
   flat(c,V([[1.047,-3.0*turn],[1.043,2.9*turn],[.84,.1]]),skinFlash.skin);
   flat(c,V([[1.065,-5.6],[1.052,-3.0*turn],[.84,.13],[.77,-1.12],[.95,-4.15]]),C.mid);
   flat(c,V([[1.069,4.65],[1.045,2.85*turn],[.80,-.05],[.39,-3.6*turn],[.47,-4.85*turn],[.82,-.02],[.98,3.86]]),C.light);
  }

 });
 const t0=Math.max(0,Math.min(1,(turn-.24)/.40)),rear=1-t0*t0*(3-2*t0);
 if(rear>0){
  const T=(x,t)=>{const q=G(t,x*.5);return[q.x*2,q.y*2];};
  c.save();c.globalAlpha*=rear;c.scale(.5,.5);paintApprovedOperations(c,giCollarOperations(T,skinFlash,0));c.restore();
 }
 spinHead(c,o,{...damagePalette(c,P,flash,'head'),sideArt:true});
 // Near sleeve shades share the jacket silhouette; only the actual fold is outlined.
 c.save();const z=new Path2D();nearArm.regions.forEach(x=>subpath(z,x));c.clip(z);faces(nearArm,cloth(false,true));c.restore();
 ends(nearArm,side(nearArm,armL));
 // Keep the integrated seat underneath. Repaint the striking thigh beyond
 // its root and the complete lower leg in the foreground of the jacket.
 // The underlying belt and jacket hem still cover the leg at its attachment.
 const kick=legL, V=kick.F, shin=kick.regions.slice(1);
 const coverage=new Path2D();
 subpath(coverage,[V(.29,-75),V(4,-75),V(4,75),V(.29,75)]);
 shin.forEach(region=>subpath(coverage,region));
 c.save(); c.clip(coverage);
 garment(kick.regions,cloth(kick.far),()=>faces(kick,cloth(kick.far)));
 c.restore();
 ends(kick,'left');
 return true;
}
function giBlend(a,b,t){
 if(typeof a!=='string'||typeof b!=='string'||!/^#[0-9a-f]{6}$/i.test(a)||!/^#[0-9a-f]{6}$/i.test(b))return a;
 return '#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
}
function paintHumanSpin(c,o,P,flash=null,displayDepth=false,sideArt=false){
 const p=o.points,order=o.frontArmDepth?(o.entryOriginalPartOrder||o.partOrder):o.partOrder,legP=damagePalette(c,P,flash,'leg',p.leftKnee);
 const joined=sideArt&&P.outfit==='gi'&&profileBattleArt.has(c);
 if(joined&&paintTailoredGi(c,o,P,flash))return;
 if(joined)giSeat(c,o,P);
 const bodyP=damagePalette(c,P,flash,'body'),headP=damagePalette(c,P,flash,'head');
 const far=side=>order.indexOf(side+'Thigh')<order.indexOf((side==='left'?'right':'left')+'Thigh');
 const farArm=side=>{const order=o.entryOriginalPartOrder||o.koOriginalPartOrder||o.partOrder;return order.indexOf(side+'UpperArm')<order.indexOf((side==='left'?'right':'left')+'UpperArm');};
 for(const part of order){c.contactPart=part;
  if(!(o.frontArmDepth&&['rightUpperArm','rightForearm','rightHand'].includes(part))&&o.visibility[part]==='occluded'&&o.weight>.99&&!o.koInferredParts?.includes(part)&&!(part==='rightThigh'||part==='rightShin'||part==='rightFoot'))continue;
  if(part==='torso'){if(!(sideArt&&P.outfit==='gi'&&profileBattleArt.has(c)&&sidekickGi(c,o,bodyP)))torso(c,o,bodyP,P);continue;}
  if(part==='head'){spinHead(c,o,{...headP,sideArt:sideArt&&P.outfit==='gi'&&profileBattleArt.has(c)});continue;}
  if(o.reviewFarLeg&&part==='rightThigh'){supportLegAligned(c,o,P,sideArt);continue;}
  if(o.reviewFarLeg&&part==='rightShin')continue;
  const side=part.startsWith('left')?'left':'right',partP=side==='left'&&/Thigh|Shin|Foot/.test(part)?legP:P,isFar=part.includes('Arm')||part.includes('Hand')?farArm(side):far(side),skin=isFar?partP.shade:partP.skin,light=isFar?partP.skin:partP.light;
  if(joined&&/Thigh|Shin|UpperArm|Forearm/.test(part)){
   const leg=/Thigh|Shin/.test(part), lead=leg?'Thigh':'UpperArm', first=part.endsWith(lead);
   const q=(leg?['Hip','Knee','Ankle']:['Shoulder','Elbow','Wrist']).map(key=>p[side+key]);
   if(q.every(Boolean)){
    const [a,b,d]=q, u=pt(b.x-a.x,b.y-a.y),v=pt(d.x-b.x,d.y-b.y);
    const T=(u.x*v.x+u.y*v.y)/(Math.hypot(u.x,u.y)*Math.hypot(v.x,v.y)||1);
    if(T<.25)giPlayCloth(c,p,side,part,partP,isFar,null,false,true);
    else if(first)giPlayCloth(c,p,side,leg?'wholeLeg':'wholeArm',partP,isFar,null,false,true);
   }
   if(!first){
    const a=leg?p[side+'Knee']:p[side+'Elbow'], b=leg?p[side+'Ankle']:p[side+'Wrist'];
    if(a&&b)segment(c,lerp(a,b,leg?.88:.72),b,2.25,2.1,partP.wrap,'#fff5de');
   }
   continue;
  }
  const full=P.outfit==='gi'&&profileBattleArt.has(c), arm=full&&/UpperArm|Forearm/.test(part)?giSleeveFabric(P,isFar):null;
  const clothLeg=full&&/Thigh|Shin/.test(part)?giLegFabric(partP,isFar):null;
  const depthClipped=displayDepth&&o.frontArmDepth?clipInferredFrontArm(c,o,part):false;
  if(part.endsWith('Thigh')){const a=p[side+'Hip'],b=p[side+'Knee'];if(a&&b){if(!giPlayCloth(c,p,side,part,partP,isFar,null,false,sideArt)){segment(c,a,b,5.5,3.6,clothLeg?clothLeg[0]:P.outfit==='gi'?(isFar?P.cloth:P.bright):skin,clothLeg?clothLeg[2]:P.outfit==='gi'?P.bright:light,clothLeg?clothLeg[1]:partP.shade);segment(c,a,lerp(a,b,.53),6,5.1,isFar?P.cloth:P.bright,P.cloth);}}}
  else if(part.endsWith('Shin')){const a=p[side+'Knee'],b=p[side+'Ankle'];if(a&&b){if(!giPlayCloth(c,p,side,part,partP,isFar,null,false,sideArt))segment(c,a,b,3.5,2.1,clothLeg?clothLeg[0]:P.outfit==='gi'?(isFar?P.cloth:P.bright):skin,clothLeg?clothLeg[2]:P.outfit==='gi'?P.bright:light,clothLeg?clothLeg[1]:partP.shade);segment(c,lerp(a,b,.88),b,2.3,2.1,partP.wrap,'#fff5de');}}
  else if(part.endsWith('Foot'))spinFoot(c,p,side,partP,isFar,o.reviewFootOrientation,-(o.koFloorRegistration?.entryProxyLift||0));
  else if(part.endsWith('UpperArm')){const a=p[side+'Shoulder'],b=p[side+'Elbow'];if(a&&b){if(giPlayCloth(c,p,side,part,P,isFar,null,sideArt&&!isFar,sideArt)){}else if(arm)segment(c,a,b,3.9,3,...arm,true);else{segment(c,a,b,3.8,2.7,skin,light,P.shade);if(['tee','gi'].includes(P.outfit))segment(c,a,lerp(a,b,P.outfit==='gi'?1:.48),3.9,3,isFar?P.cloth:P.bright,P.cloth);}}}
  else if(part.endsWith('Forearm')){const guide=o.guides[part],a=guide?.start||p[side+'Elbow'],b=guide?.end||p[side+'Wrist'];if(a&&b){if(giPlayCloth(c,p,side,part,P,isFar,guide,false,sideArt)){}else if(arm)segment(c,a,b,2.9,1.8,...arm,true);else segment(c,a,b,2.9,1.8,P.outfit==='gi'?(isFar?P.cloth:P.bright):skin,light,P.shade);segment(c,lerp(a,b,.72),b,2.2,2.2,P.wrap,'#fff4dd');}}
  else if(part.endsWith('Hand')){const wrist=p[side+'Wrist'],handPoint=p[side+'Hand'];if(wrist&&handPoint){if(Math.hypot(wrist.x-handPoint.x,wrist.y-handPoint.y)>.1)segment(c,wrist,handPoint,1.8,2.2,skin,light,P.shade);(joined?tailoredHand:hand)(c,handPoint,Math.hypot(wrist.x-handPoint.x,wrist.y-handPoint.y)>.1?wrist:p[side+'Elbow']||wrist,P,isFar);}}  if(depthClipped)c.restore();
 }
}

// The exact same unmodified primitives are metered conservatively. R9 display
// may occlude only interior torso pixels; floor metering is intentionally not
// clipped. Core floor-envelope equivalence is tested; KO remains a separate gate.
export function fourTracePaintBounds(rig,palette){const b=paintBoundsContext();paintHumanSpin(b.context,rig,{...palette,reviewHeadRoll:rig.referenceHeadRoll});return b.result();}
export function fourTraceFloorRegistration(rig,palette){
 const meta=rig.koFloorRegistration;
 if(!meta)return{lift:0,inheritedAllowance:0,applied:false};
 const current=fourTracePaintBounds(rig,palette),sourcePenetration=0,inheritedAllowance=0;
 // Shared live/KO foot calibration has already removed the old source deficit.

 // Cancel only the existing rigid sparse-proxy lift in DISPLAY space before
 // replacing it with the painted envelope. Its .26 boundary otherwise pops.
 const proxyLift=meta.entryProxyLift||0;
 return{lift:Math.max(0,current.maxY+proxyLift-inheritedAllowance)-proxyLift,inheritedAllowance,sourcePenetration,current,proxyLift,applied:true};
}
export function paintFourTrace(c,rig,palette,flash=[],sideArt=false){
 const registration=fourTraceFloorRegistration(rig,palette);
 c.save();if(registration.lift)c.translate(0,-registration.lift);
 paintHumanSpin(c,rig,{...palette,reviewHeadRoll:rig.referenceHeadRoll},flash,true,sideArt);c.restore();
}

// Identical existing painter; no style or coordinates altered.
export {paintResolvedFoot as paintResolvedFootContactGeometry};

// Contact reads the identical trace head painter; caller applies its shared floor registration.
export function paintFourTraceHeadContactGeometry(c,rig,palette){spinHead(c,rig,{...palette,reviewHeadRoll:rig.referenceHeadRoll});}
