import{appearancePalette,hairShape}from'./appearance.js';
import{add,sub,mul,len}from'./approved-2d-core.js';
// B review: color planes inside the original filled path. Only live display
// callers opt in; contact geometry, frame bounds and render probes do not.
export const profileBattleArt=new WeakMap();
// Private Gi review: use the same matte, low-ink cloth family as approved A.
export const profileGiA=new WeakSet();
export function giAFacet(c,T,base,shadow,light,alpha){
 // Continuous large planes, with a short fold at each tension point.
 const paint=(coords,col)=>tintB(c,coords.map(([u,v])=>T(u,v)),col,alpha);
 paint([[-.1,-1.3],[.22,-.83],[.56,-.48],[1.1,-.64],[1.16,-1.5]],shadow);
 paint([[.14,.87],[.37,.61],[.63,.24],[.89,.04],[.58,.05],[.33,.36]],light);
 paint([[.66,.96],[.87,.46],[1.06,.14],[.90,.61],[.80,1.2]],shadow);
}

const isCloth=(c,color)=>profileBattleArt.get(c)?.has(color);
const tintB=(c,points,color,alpha)=>{
 c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
};
export function profileClothSegment(c,color,ax,ay,bx,by,r1,r2){
 if(!isCloth(c,color))return false;
 c.save();c.clip();
 const alpha=c.globalAlpha;
 c.translate(ax,ay);const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1;c.rotate(Math.atan2(dy,dx));
 if(profileGiA.has(c)){
  giAFacet(c,(t,u)=>[L*t,(r1+(r2-r1)*t)*u],color,giTone(color,'#222332',.23),giLight(color,'#393744',.24),alpha);
  c.restore();return true;
 }
 // Offset panels, not a specular center stripe; knees/elbows retain the existing joints.
 tintB(c,[[-r1,r1],[L+r2,r2],[L+r2,-r2*.23],[L*.60,-r2*.12],[L*.38,r1*.27],[L*.17,-r1*.21],[-r1,r1*.13]],'#1c202d',alpha*.36);
 tintB(c,[[-r1,-r1],[L*.76,-r2],[L*.49,-r2*.24],[L*.21,-r1*.48],[-r1,-r1*.1]],'#fff4d7',alpha*.22);
 if(L>r1*2.7)tintB(c,[[L*.46,r2*.4],[L*.79,-r2*.24],[L*.71,r2*.60],[L*.56,r2*.66]],'#252633',alpha*.24);
 c.restore();return true;
}
export function profileClothQuad(c,color,p){
 if(p.length!==4||!isCloth(c,color))return;
 const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const q=d(p[0],p[1])+d(p[2],p[3])>d(p[1],p[2])+d(p[3],p[0])?[p[1],p[2],p[3],p[0]]:p;
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const A=mid(q[0],q[1]),B=mid(q[2],q[3]),r1=d(q[0],q[1])/2,r2=d(q[2],q[3])/2;
 if(d(A,B)>Math.min(r1,r2)*1.35)profileClothSegment(c,color,...A,...B,r1,r2);
}
export function profileFacePlane(c,P){
 if(!profileBattleArt.has(c))return false;
 const alpha=c.globalAlpha;c.save();
 // Small matte planes, restricted to the existing profile silhouette.
 tintB(c,[[-4.6,1.8],[-2.8,5.6],[1,7.55],[4.6,5.65],[4.6,3.25],[3.4,3.7],[3.4,4.9],[1,6.0],[-2.7,4.15],[-4.6,.45]],P.shade,alpha*.35);
 tintB(c,[[.4,-4.8],[3.9,-3.5],[4.2,-.3],[5.8,1.45],[4.1,2.12],[2.8,.3],[.85,.5]],P.light,alpha*.64);
 c.restore();return true;
}
export function profileFaceDetails(c,P){
 if(!profileBattleArt.has(c))return false;
 const a=c.globalAlpha;c.save();
 tintB(c,[[-2.85,-.2],[-1.15,-.45],[-.9,1.1],[-2.35,2.35],[-2.9,1.3]],P.light,a*.78);
 tintB(c,[[-2.12,.38],[-1.52,.42],[-1.55,1.3],[-2.12,1.53]],P.shade,a*.9);
 tintB(c,[[1.45,-2.0],[4.37,-2.4],[4.6,-1.52],[3.75,-1.26],[1.6,-1.08]],'#22232b',a*.94);
 tintB(c,[[2.63,-.86],[4.14,-.89],[3.98,-.28],[2.67,-.18]],'#eee0d1',a*.9);
 tintB(c,[[3.29,-.91],[3.95,-.94],[3.80,-.22],[3.27,-.21]],'#24272c',a);
 tintB(c,[[2.65,4.05],[4.95,3.86],[4.93,4.55],[3.46,4.68]],'#372724',a*.94);
 c.restore();return true;
}
// B2 display-only tailoring. Bone centers and end anchors are read, never changed.
export function giSilhouette(a,b,d,L,unit=1,split=null){
 const norm=(p,q)=>{const x=q[0]-p[0],y=q[1]-p[1],z=Math.hypot(x,y)||1;return [-y/z,x/z]};
 const u=norm(a,b),v=norm(b,d),mix=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t);
 const sections=[[a,u,L?5.5:3.9,L?5.1:4.3],
 [mix(a,b,.22),u,L?7.5:5.8,L?6.5:5.7],
 [mix(a,b,.48),u,L?7.0:5.25,L?6.4:5.1],
 [mix(a,b,.78),u,L?5.75:4.8,L?5.7:4.55],
 [b,mix(u,v,.35),L?5.05:4.75,L?5.05:4.25],
 [b,mix(u,v,.72),L?4.55:4.10,L?4.8:4.15],
 [mix(b,d,.26),v,L?5.0:4.25,L?4.15:4.0],
 [mix(b,d,.56),v,L?4.5:3.85,L?3.9:3.35],
 [mix(b,d,L?.90:.77),v,L?3.65:3.05,L?3.3:2.85]];
 // Reduce cloth ease only. Keep the joint centres, roots and cuff seams fixed.
 const ease=L?[1,.91,.91,.94,.96,.96,.93,.95,1]:[1,.89,.91,.94,.96,.96,.94,.97,1];
 const side=(i,k)=>{const [p,n,l,r]=sections[i]; const w=unit*(k>=0?l:r)*k*ease[i];return[p[0]+n[0]*w,p[1]+n[1]*w]};
 const left=sections.map((_,i)=>side(i,1)),right=sections.map((_,i)=>side(i,-1));
 // Broad angular folds at the sleeve cap, the bend and each cuff. No pixel-read or extra surface.
 const pick=p=>p.map(([i,x])=>side(i,x));
 const lo=split==='shin'?5:0,hi=split==='thigh'?6:sections.length;
 return [left.slice(lo,hi).concat(right.slice(lo,hi).reverse()),
  pick([[0,-.82],[1,-1],[2,-1],[3,-1],[4,-1],[5,-.78],[6,-.77],[7,-1],[8,-1],[8,-.20],[7,.10],[6,-.22],[5,.62],[4,.33],[3,-.36],[2,.29],[1,-.15]]),
  pick([[0,.30],[1,.91],[2,.97],[3,.91],[4,.61],[3,.21],[2,.45],[1,.46]]),
  pick([[5,.3],[6,.92],[7,.90],[8,.86],[8,.13],[7,.21],[6,.43]]),
  pick([[2,.22],[3,.76],[4,.94],[4,.42],[3,.22],[2,-.27]]),
  pick([[5,-.92],[6,.55],[7,.65],[8,.22],[7,.31],[6,-.24]])];
}
export function giInk(color){
 const h=typeof color==='string'&&color.match(/^#([0-9a-f]{6})$/i);
 if(!h)return '#262627';
 return '#'+h[1].match(/../g).map((x,i)=>Math.max(0,Math.round(parseInt(x,16)*.20+[22,20,22][i])).toString(16).padStart(2,'0')).join('');
}
const giColors=new Map();
export function giLight(base,shade,weight=.36){
 const key=base+shade+weight; if(giColors.has(key))return giColors.get(key);
 if(!/^#[a-f0-9]{6}$/i.test(base)||!/^#[a-f0-9]{6}$/i.test(shade))return base;
 const rgb=base.slice(1).match(/../g).map((x,i)=>{const b=parseInt(x,16),d=parseInt(shade.slice(1+i*2,3+i*2),16);return Math.min(255,Math.max(0,Math.round(b+(b-d)*weight))).toString(16).padStart(2,'0')});
 const result='#'+rgb.join('');if(giColors.size<220)giColors.set(key,result);return result;
}
// A gi remains one cloth color on both legs. Far-leg shading shifts within
// the outfit palette and never uses the near-black outline as an area fill.
function giTone(a,b,t){
 if(typeof a!=='string'||typeof b!=='string'||!/^#[0-9a-f]{6}$/i.test(a)||!/^#[0-9a-f]{6}$/i.test(b))return a;
 return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
}
// Subtle fabric-only shading for the original split sleeve silhouettes.
export function giSleeveFabric(P,far){
 const base=far?giTone(P.bright,P.cloth,.51):P.bright;
 return [base,giTone(giLight(P.bright,P.cloth,.14),P.cloth,far?.37:.04),giTone(P.bright,P.cloth,far?.93:.70)];
}
export function giLegFabric(P,far){
 const C=P.giClothBase??P, tone=C.bright,shade=C.cloth;
 return [far?giTone(tone,shade,.53):P.bright,giTone(tone,shade,far?.94:.73),giTone(giLight(tone,shade,.24),shade,far?.38:.06)];
}
// Two bands start on either side of the neck. These are open lapel edges,
// not closed outlined chest patches, and use the fabric colors.
export function giFrontFromShoulders(dx){
 if(!Number.isFinite(dx))return 0;
 const x=Math.max(0,Math.min(1,(dx-1.0)/3.0));
 return x*x*(3-2*x);
}
const giOpeningT=t=>Math.max(0,Math.min(1,(t-.24)/.40));
export function giRearNeckBase(a,b,front){
 const w=giOpeningT(front),rear=1-w*w*(3-2*w),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
 if(!len||rear===0)return a;
 const t=Math.min(.53,4.0/len)*rear;
 return{x:a.x+dx*t,y:a.y+dy*t};
}
// A rear neck opening uses the existing neck footprint, not a raised flag
// attached to the shoulder. Fill the lower neck with the jacket palette.
export function giRearNeckFabric(a,b,C,front,unit=1){
 const q=giOpeningT(front),rear=1-q*q*(3-2*q),dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);
 if(l<unit*.15||rear<.01)return [];
 const x=dx/l,y=dy/l;
 const e=Math.min(l*.46,3.65*unit)*rear;
 const p=(u,v)=>[a.x+x*u-y*v*unit,a.y+y*u+x*v*unit];
 const seam=[p(e, -3.18),p(e+.28*unit*rear,-1.48),p(e+.25*unit*rear,1.40),p(e-.06*unit*rear,3.10)];
 const base=giTone(C.bright,C.cloth,.43),shade=giTone(C.bright,C.cloth,.70);
 return [
  ['poly',[...seam,p(-2.17*unit,3.45),p(-2.60*unit,.5),p(-2.05*unit,-3.50)],base],
  ['poly',[p(e-.12*unit,1.77),seam[3],p(-2.17*unit,3.45),p(-1.95*unit,1.94)],shade],
  ['line',seam[0],seam[1],.48*unit*rear,shade],
  ['line',seam[1],seam[2],.48*unit*rear,shade],
  ['line',seam[2],seam[3],.48*unit*rear,shade],
 ];
}
export function paintGiRearNeckFabric(c,a,b,C,front){
 paintApprovedOperations(c,giRearNeckFabric(a,b,C,front));
}
export function giCollarOperations(T,C,front=0,preserveFront=false){
 const view=Math.max(0,Math.min(1,Number.isFinite(front)?front:0));
 const turn=giOpeningT(view),w=preserveFront?view:view*turn*turn*(3-2*turn),ops=[];
 if(!preserveFront&&view<.64){
  // Cut the rear collar along the nape, not through the upper back.
  const r=1-turn*turn*(3-2*turn);
  const edge=[[ -8.8,1.046],[-4.5,1.012],[1.4,1.002],[7.8,1.034]];
  const top=edge.map(([x,t],i)=>T(x,t+r*[.008,.065,.065,.011][i]));
  const bottom=[T(5.8,.984),T(0,.955),T(-5,.974)];
  ops.push(['poly',[...top,...bottom],giTone(C.bright,C.cloth,.63*(1-w))]);
  for(let i=1;i<top.length;i++)ops.push(['line',top[i-1],top[i],.70*r,giTone(C.bright,C.cloth,.86)]);
 }
 if((preserveFront||view>=.64)&&w<1){
  const back=giTone(C.bright,C.cloth,.63*(1-w));
  ops.push(['poly',[T(-8.8,1.046),T(-4.5,1.012),T(1.4,1.002),T(7.8,1.034),T(5.8,.984),T(0,.955),T(-5,.974)],back]);
 }
 if(w<.005)return ops;
 const L=(x,t)=>T(x,1.042+(t-1.042)*w);
 const edge=giTone(C.bright,giTone(C.cloth,giInk(C.cloth),.18),w),left=giTone(C.bright,C.cloth,.38*w),right=giTone(C.bright,giLight(C.bright,C.cloth,.32),w);
 return ops.concat([
  ['poly',[L(-6.4,1.045),L(5.1,1.045),L(4.2,.96),L(.9,.80),L(-2.0,.91)],C.skin],
  ['poly',[L(-10.5,1.057),L(-6.4,1.07),L(-3.8,.955),L(1.6,.763),L(-.6,.708),L(-5.3,.91)],left],
  ['poly',[L(5.3,1.081),L(9.0,1.043),L(5.9,.923),L(1.15,.748),L(-3.2,.60),L(-4.2,.645),L(-.1,.794),L(3.75,.95)],right],
  ['line',L(-6.4,1.054),L(1.1,.765),1.46*w,edge],
  ['line',L(5.55,1.073),L(-3.4,.624),1.46*w,edge],
 ]);
}
// Use knee's approved cloth envelope in split-painter lanes, keeping each
// draw in its original depth slot. The fabric-only B11 colors stay intact.
export function giPlayCloth(c,p,side,part,P,far,guide=null,joinShoulder=false,graphic=false){
 if(P.outfit!=='gi'||!profileBattleArt.has(c))return false;
 const leg=/Thigh|Shin|wholeLeg/.test(part),upper=/Thigh|UpperArm/.test(part);
 const keys=leg?['Hip','Knee','Ankle']:['Shoulder','Elbow','Wrist'];
 const chain=keys.map(k=>p[side+k]);
 if(guide?.start&&!upper)chain[1]=guide.start;
 if(guide?.end&&!upper)chain[2]=guide.end;
 if(!chain.every(v=>v&&Number.isFinite(v.x)&&Number.isFinite(v.y)))return false;
 const [a,b,d]=chain.map(v=>[v.x,v.y]);
 if(Math.hypot(a[0]-b[0],a[1]-b[1])<.03||Math.hypot(b[0]-d[0],b[1]-d[1])<.03)return false;
 const whole=part==='wholeLeg'||part==='wholeArm',split=whole?null:upper?'thigh':'shin';
 const shape=giSilhouette(a,b,d,leg,1,split);
 if(graphic){
  const [base,shadow,light]=leg?giLegFabric(P,far):(()=>{const [b,l,s]=giSleeveFabric(P,far);return [b,s,l]})();
  const ink=giTone(giInk(base),'#182132',.64);
  const a0=c.globalAlpha, x=[...shape[0]], N=x.length/2;
  const P0=(i,t)=>[x[i][0]*(1-t)+x[x.length-i-1][0]*t,x[i][1]*(1-t)+x[x.length-i-1][1]*t];
  const region=(verts,color)=>tintB(c,verts.map(([i,t])=>P0(i,t)),color,a0);
  const dark=giTone(shadow,ink,far?.39:.43), mid=giTone(shadow,base,far?.23:.20), sheen=giLight(light,dark,far?.16:.32);
  c.save();
  tintB(c,x,mid,a0);c.clip();
  const j=N-1,k=N-2;
  region([[0,.88],[1,.77],[2,.59],[k,.53],[j,.67],[j,.10],[k,.13],[1,.18],[0,.23]],base);
  region([[0,.2],[1,.10],[2,.28],[k,.28],[j,.11],[j,0],[0,0]],dark);
  region([[0,.96],[1,.85],[2,.59],[k,.80],[j,.85],[j,1],[0,1]],dark);
  region([[1,.48],[2,.43],[Math.min(3,k),.68],[k,.80],[j,.85],[j,.70],[k,.66],[2,.60]],dark);
  region([[0,.75],[1,.46],[2,.54],[k,.32],[k,.49],[2,.73],[1,.64]],sheen);
  region([[1,.06],[1,.25],[2,.42],[k,.21],[2,.11]],dark);
  region([[2,.85],[k,.51],[k,.71],[j,.86],[k,.85]],shadow);
  region([[k,.07],[j,.16],[j,.36],[k,.23],[Math.max(1,k-1),.29]],shadow);
  if(split!=='thigh'&&!upper){
   region([[k,0],[j,0],[j,1],[k,.92],[j,.79],[j,.18]],dark);
   region([[k,.09],[j,.18],[j,.84],[k,.88],[j,.73],[j,.24]],sheen);
  }else{
   region([[1,.07],[2,.24],[2,.45],[1,.23]],mid);
   region([[k,.65],[j,.44],[j,.68],[k,.88]],dark);
  }
  c.beginPath();
  for(let i=0;i<x.length;i++){const [u,v]=x[i];if(!i||(upper&&i===N)||(split==='shin'&&i===N))c.moveTo(u,v);else c.lineTo(u,v);}
  if(!split)c.closePath();
  c.strokeStyle=ink;c.lineWidth=1.48;c.lineJoin='round';c.stroke();c.restore();return true;
 }
 if(leg)giFinish(c,shape,...giLegFabric(P,far),1,split);
 else{const [base,light,shade]=giSleeveFabric(P,far);giFinish(c,shape,base,shade,light,1,joinShoulder&&upper?'shoulder':split);}
 return true;
}
export function giFinish(c,shape,base,shadow,light,unit=1,split=null){
 const a=c.globalAlpha;
 c.save();
 const p=shape[0];
 tintB(c,p,base,a);
 // Do not ink the shared knee edge of the two Dutch cloth layers.
 if(split){c.beginPath();if(split==='shoulder'){const half=p.length/2;p.forEach(([x,y],i)=>i===0||i===half?c.moveTo(x,y):c.lineTo(x,y));}else if(split==='shin'){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));}
 else{const half=p.length/2;for(let i=0;i<p.length;i++){const [x,y]=p[(half+i)%p.length];i?c.lineTo(x,y):c.moveTo(x,y);}}}
 c.strokeStyle=giInk(base);c.lineWidth=.78*unit;c.lineJoin='bevel';c.stroke();
 if(split){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();}c.clip();
 if(profileGiA.has(c)){
  const n=p.length/2;
  const spread=(i,t)=>[p[i][0]*(1-t)+p[p.length-1-i][0]*t,p[i][1]*(1-t)+p[p.length-1-i][1]*t];
  const patch=(a0,v)=>tintB(c,a0.map(([i,t])=>spread(Math.min(n-1,Math.max(0,i)),t)),v,a);
  const k=n-1,m=Math.max(1,n-3);
  patch([[0,0],[1,.18],[m,.31],[k,.18],[k,0]],giTone(base,shadow,.69));
  patch([[0,.68],[1,.53],[m,.39],[k,.70],[m,.68],[1,.78]],giTone(base,light,.85));
  patch([[m,.74],[k,.35],[k,.66],[m,.89]],giTone(base,shadow,.62));
  c.restore();return;
 }
 tintB(c,shape[1],shadow,a*.91);tintB(c,shape[2],light,a*.67);
 tintB(c,shape[3],light,a*.62);tintB(c,shape[4],shadow,a*.75);tintB(c,shape[5],shadow,a*.83);
 c.restore();
}
// Return a hem-only transform in the local drawing space. The belt and upper
// seams keep their old anchors. No dynamics state or changes to the joint rig.
export function giHemDrape(hip0,knee0,hip1,knee1,unit=1){
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
 const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
 function pull(h,k){
  if(!h||!k)return [0,0];
  const dx=k[0]-h[0],dy=k[1]-h[1],len=Math.hypot(dx,dy);
  if(!Number.isFinite(len)||len<.01)return[0,0];
  const lean=dx/len,down=dy/len;
  const lift=smooth((.91-down)/1.05);
  return [lean*(1.7+4.3*lift),-7.1*lift];
 }
 const a=pull(hip0,knee0),b=pull(hip1,knee1);
 const width=Math.max(unit*2.4,Math.abs((hip1?.[0]??0)-(hip0?.[0]??0))*.58);
 const order=clamp(((hip1?.[0]??0)-(hip0?.[0]??0))/(unit*5),-1,1);
 return ([x,y])=>{
  if(y<=-unit)return [x,y];
  const edge=smooth((y+unit)/(10.2*unit));
  const side=.5+(smooth((x/width+1)*.5)-.5)*order;
  return[x+edge*unit*(a[0]+(b[0]-a[0])*side),y+edge*unit*(a[1]+(b[1]-a[1])*side)];
 };
}
// Shared display-only belt and panels, in the approved body drawing space (2x).
export function giWaistOperations(a,hip0,knee0,hip1,knee1,C){
 const out=[];
 const drape=giHemDrape(hip0,knee0,hip1,knee1,2);
 const J=p=>p.map(([x,y])=>add(a,drape([x-Math.sign(x)*Math.max(0,Math.abs(x)-13)*.26,y])));
 out.push(['inkpoly',J([[-14,-4],[13,-4],[17,2],[18,12],[10,14],[1,11],[-5,15],[-19,13],[-18,3]]),C.bright,.52]);
 out.push(['poly',J([[-17,2],[-9,-2],[-5,-1],[-8,5],[-5,10],[-2,13],[-13,13],[-18,12]]),giTone(C.bright,C.cloth,.73)]);
 out.push(['poly',J([[3,-1],[10,-2],[15,3],[16,10],[9,12],[2,9],[7,5]]),giTone(C.bright,C.cloth,.44)]);
 out.push(['poly',J([[-3,.4],[.3,-2],[5,-1],[3,3],[-2,9],[-5,8]]),giLight(C.bright,C.cloth,.24)]);
 out.push(['line',add(a,[-15,-4]),add(a,[15,-4]),4,C.accent||'#e6e1bd']);
 return out;
}
export function approvedBodyOperations(j,face=1,alt=false,appearance=null,headTilt=0,tailored=false,preserveStrikeLeg=false,front=null){let part=null,o=[],tag=v=>{Object.defineProperty(v,'contactPart',{value:part});o.push(v)},poly=(p,c)=>tag(['poly',p,c]),oval=(p,rx,ry,c,a=0)=>tag(['oval',p,rx,ry,c,a]),line=(a,b,w,c)=>tag(['line',a,b,w,c]);
function character(j,face,alt){const base=alt?{skin:'#aa7458',light:'#d69a76',shade:'#794f41',cloth:'#773e43',bright:'#a95b58'}:{skin:'#ce956b',light:'#f0bb81',shade:'#9c684c',cloth:'#255660',bright:'#3f7d83'},C=appearancePalette(appearance,base,alt?1:0);const screen=p=>[p[0]*2,-p[1]*2];const s={};for(const[k,p]of Object.entries(j))s[k]=screen(p);oval([screen(j.support_ankle)[0],3],31,3,'#314c4650');
function seg(a,b,r1,r2,color,shade=true){let v=sub(b,a),l=len(v)||1,n=[-v[1]/l,v[0]/l];poly([add(a,mul(n,r1)),add(b,mul(n,r2)),add(b,mul(n,-r2)),add(a,mul(n,-r1))],color);oval(a,r1,r1,color);oval(b,r2,r2,color);if(shade)line(add(a,mul(n,-r1*.6)),add(b,mul(n,-r2*.6)),1.3,C.shade)}
function foot(side,far){part=side+'Foot';let a=s[side+'_ankle'],h=s[side+'_heel'],t=s[side+'_toe'],v=sub(t,h),l=len(v)||1,n=[v[1]/l,-v[0]/l];if(n[0]*(a[0]-h[0])+n[1]*(a[1]-h[1])<0)n=mul(n,-1);poly([h,t,add(t,mul(n,4)),add(a,[0,-4]),add(h,mul(n,7))],far?C.shade:C.skin);line(h,t,2,'#354548');line(add(h,[0,-2]),add(t,[0,-2]),1,C.light)}
const trim=tailored&&C.outfit==='gi';const sewn=(a,b,d,leg,far,split=null)=>tag(['sewn',giSilhouette(a,b,d,leg,2,split),...(leg?giLegFabric(C,far):[far?C.cloth:C.bright,far?giInk(C.cloth):C.cloth,far?C.bright:giLight(C.bright,C.cloth)]),split]);
function leg(side,far){part=side+'Leg';let hip=s[side+'_hip'],k=s[side+'_knee'],a=s[side+'_ankle'];if(trim){const split=preserveStrikeLeg&&side==='strike';if(split)sewn(hip,k,a,true,far,'thigh');const front=o.length;sewn(hip,k,a,true,far,split?'shin':null);seg(add(k,mul(sub(a,k),.77)),a,4.8,4.2,'#e7e5c6',false);if(split)for(let i=front;i<o.length;i++)Object.defineProperty(o[i],'dutchForeground',{value:true});foot(side,far);return;}seg(hip,k,11,7.2,C.outfit==='gi'?(far?C.cloth:C.bright):(far?C.shade:C.skin));seg(k,a,7,4.2,C.outfit==='gi'?(far?C.cloth:C.bright):(far?C.shade:C.skin));seg(hip,add(hip,mul(sub(k,hip),.42)),11.5,9.5,far?C.cloth:C.bright);seg(add(k,mul(sub(a,k),.77)),a,4.8,4.2,'#e7e5c6',false);foot(side,far)}
function arm(side,far){part=side+'Arm';let sh=s[side+'_shoulder'],e=s[side+'_elbow'],w=s[side+'_wrist'],h=s[side+'_hand'];if(trim)sewn(sh,e,w,false,far);else{seg(sh,e,7.6,5.4,far?C.shade:C.skin);if(['tee','gi'].includes(C.outfit))seg(sh,add(sh,mul(sub(e,sh),C.outfit==='gi'?1:.48)),7.7,6,far?C.cloth:C.bright);seg(e,w,5.8,3.6,C.outfit==='gi'?(far?C.cloth:C.bright):(far?C.shade:C.skin));}seg(add(e,mul(sub(w,e),.72)),w,4.3,3.8,'#e8e7cc',false);seg(w,h,3.6,4.6,far?C.shade:C.skin);oval(h,6.8,5.6,far?C.shade:C.light,Math.atan2(h[1]-w[1],h[0]-w[0]));line(add(h,[0,-2]),add(h,[face*3,0]),1,C.shade)}
o.push(['region','leg']);leg('support',true);leg('strike',false);o.push(['region',null]);arm('far',true);
// The same shared waist endpoints join the shorts, spine surface and belt.
part='body';o.push(['region','body']);let a=s.center,b=s.chest,v=sub(b,a),l=len(v),n=[-v[1]/l,v[0]/l];if(trim){
 const T=(x,t)=>add(add(a,mul(v,t)),mul(n,x));
 const shell=[T(-13,.02),T(-16.2,.4),T(-20.5,.8),T(-16.3,1.06),T(-6,1.1),T(9,1.04),T(17.9,.84),T(17,.66),T(12.7,.39),T(12,.02)];
 tag(['inkpoly',shell,C.bright,.7]);
 poly([T(-14,.12),T(-12,.35),T(-19.7,.78),T(-15.3,.95),T(-10,.63),T(-6,.4),T(-10,.18),T(-5,.05)],C.cloth);
 seg(b,s.head,5.4,5.4,C.skin,false);
 const neckView=front??giFrontFromShoulders(j.far_shoulder?.[0]-j.near_shoulder?.[0]);
 for(const op of giCollarOperations(T,C,neckView)){op.collar=true;tag(op);}
 for(const op of giRearNeckFabric({x:b[0],y:b[1]},{x:s.head[0],y:s.head[1]+8},C,neckView,1.8)){op.collar=true;tag(op);}
 for(const op of giWaistOperations(a,s.support_hip,s.support_knee,s.strike_hip,s.strike_knee,C))tag(op);
}else{poly([add(a,mul(n,-13)),add(b,mul(n,-17)),add(b,mul(n,17)),add(a,mul(n,13))],C.outfit&&C.outfit!=='shorts'?C.bright:C.skin);poly([add(a,mul(n,3)),add(b,mul(n,5)),add(b,mul(n,17)),add(a,mul(n,13))],C.outfit&&C.outfit!=='shorts'?C.cloth:C.shade);seg(C.outfit&&C.outfit!=='shorts'?b:a,s.head,5.4,5.4,C.skin,false); // neck hidden below torso/head
if(C.outfit==='gi'){line(add(b,mul(n,-9)),add(a,mul(v,.52)),2.4,C.cloth);line(add(b,mul(n,9)),add(a,mul(n,-3)),2.4,C.cloth);}
// Rounded cloth bridge stays inside the old pelvis bounds and uses the same near-thigh fabric.
const cap=[[-14,-4],[14,-4],[15.4,-1.3],[16,2.1],[14.8,6.6],[11,10.4],[4,12],[-2,12],[-9.6,11],[-14.6,7.8],[-16,3.4],[-15.6,-.8]];poly(cap.map(p=>add(a,p)),C.bright);poly([[-14,-4],[-11.2,-2.7],[-10.4,3.2],[-6.8,11.7],[-9.6,11],[-14.6,7.8],[-16,3.4],[-15.6,-.8]].map(p=>add(a,p)),C.cloth);line(add(a,[-16,-4]),add(a,[16,-4]),4,C.accent||'#e6e1bd');line(add(a,[3,-1]),add(a,[3,9]),1,'#d7d9bb');
}
part='head';o.push(['region','head']);let h=s.head;oval(h,11,15.2,C.skin);const hs=hairShape(C.hairStyle);poly(hs?hs.map(p=>add(h,[p[0]*1.9,p[1]*1.9])):[add(h,[-11,0]),add(h,[-11,-9]),add(h,[-6,-15]),add(h,[5,-15]),add(h,[11,-8]),add(h,[8,-4]),add(h,[-3,-5]),add(h,[-6,1])],'#293b40');oval(add(h,[face*8,-2]),1.3,1.1,'#253b40');poly([add(h,[face*10,-1]),add(h,[face*14,3]),add(h,[face*10,4])],C.skin);line(add(h,[face*6,8]),add(h,[face*10,8]),1.2,C.shade);o.push(['region',null]);arm('near',false);
if(false){for(const side of['support','strike','near','far']){const names=side==='near'||side==='far'?['shoulder','elbow','wrist']:['hip','knee','ankle'];for(let i=1;i<3;i++)line(s[side+'_'+names[i-1]],s[side+'_'+names[i]],1,'#ff5ba0');for(const x of names)oval(s[side+'_'+x],2.2,2.2,'#7ceee6')}line(s.center,s.chest,1,'#ff5ba0');oval(s.head,2,2,'#7ceee6')}
}
character(j,face,alt);if(headTilt){const center=[j.head[0]*2,-j.head[1]*2],rot=p=>{const x=p[0]-center[0],y=p[1]-center[1];return[center[0]+x*Math.cos(headTilt)-y*Math.sin(headTilt),center[1]+x*Math.sin(headTilt)+y*Math.cos(headTilt)]};let head=false;for(const op of o){if(op[0]==='region'){head=op[1]==='head';continue}if(!head)continue;if(op[0]==='poly')op[1]=op[1].map(rot);if(op[0]==='oval'){op[1]=rot(op[1]);op[5]+=headTilt}if(op[0]==='line'){op[1]=rot(op[1]);op[2]=rot(op[2]);}}}return o}
export function paintApprovedOperations(c,ops,flashes=[]){let region=null,prior=null;const tint=color=>{const f=flashes.find(f=>f.target===region);if(!f||!/^#[a-fA-F0-9]{6}$/.test(color))return color;return '#'+color.slice(1).match(/../g).map((n,i)=>Math.round(parseInt(n,16)*(1-f.alpha)+[255,38,56][i]*f.alpha).toString(16).padStart(2,'0')).join('')};for(const op of ops){const prev=prior;prior=op;c.contactPart=op.contactPart;let[k,...a]=op;if(k==='region'){region=a[0];continue}if(k==='sewn'){giFinish(c,a[0],tint(a[1]),tint(a[2]),tint(a[3]),2,a[4]);continue}if(k==='inkpoly'){tintB(c,a[0],tint(a[1]),c.globalAlpha);c.lineWidth=a[2]*2;c.lineJoin='bevel';c.strokeStyle=giInk(a[1]);c.stroke();if(profileGiA.has(c)&&op.contactPart==='body'&&a[0].length>=9){const p=a[0];c.save();c.clip();tintB(c,[p[2],p[3],p[4],[(p[3][0]+p[8][0])/2,(p[3][1]+p[8][1])/2],p[1]],giTone(a[1],'#302c37',.22),c.globalAlpha);c.restore();}continue}if(k==='poly'){c.beginPath();a[0].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=tint(a[1]);c.fill();if(!op.collar&&op.contactPart&&op.contactPart!=='head'&&!flashes.some(f=>f.target===region))profileClothQuad(c,a[1],a[0])}if(k==='oval'){c.beginPath();c.ellipse(...a[0],a[1],a[2],a[4],0,Math.PI*2);c.fillStyle=tint(a[3]);c.fill()}if(k==='line'){if(a[2]===1.3&&/[AL](rm|eg)$/.test(op.contactPart??'')&&prev?.[0]==='oval'&&isCloth(c,prev[4])&&!flashes.some(f=>f.target===region))continue;c.beginPath();c.moveTo(...a[0]);c.lineTo(...a[1]);c.lineWidth=a[2];c.strokeStyle=tint(a[3]);c.lineCap='round';c.stroke()}}}

export function paintApprovedBody(c,j,face=1,alt=false,flashes=[],appearance=null,headTilt=0){paintApprovedOperations(c,approvedBodyOperations(j,face,alt,appearance,headTilt,profileBattleArt.has(c)),flashes);}
export function paintApprovedFaceContactGeometry(c,j,face=1,alt=false,appearance=null){
 const ops=approvedBodyOperations(j,face,alt,appearance),start=ops.findIndex(o=>o[0]==='region'&&o[1]==='head'),head=ops.slice(start+1,start+6);
 if(start<0||head.length!==5||head[0][0]!=='oval'||head[3][0]!=='poly')throw Error('Approved face operation contract changed');
 paintApprovedOperations(c,[head[0],head[3]]);
}

export function paintCupGiA(c,j,face,alt,flashes,appearance,headTilt=0){
 const ops=approvedBodyOperations(j,face,alt,appearance,headTilt,true);
 const a=ops.findIndex(op=>op[0]==='region'&&op[1]==='head'),b=ops.findIndex((op,i)=>i>a&&op[0]==='region');
 if(a===-1||b===-1||!j.head){paintApprovedOperations(c,ops,flashes);return;}
 paintApprovedOperations(c,ops.slice(0,a),flashes);
 const base=alt?{skin:'#aa7458',light:'#d69a76',shade:'#794f41',cloth:'#773e43',bright:'#a95b58'}:{skin:'#ce956b',light:'#f0bb81',shade:'#9c684c',cloth:'#255660',bright:'#3f7d83'};
 const P=appearancePalette(appearance,base,alt?1:0),flash=flashes?.find(f=>f.target==='head'),k=flash?.alpha||0;
 if(k){for(const col of ['skin','light','shade'])if(/^#[0-9a-f]{6}$/i.test(P[col]))P[col]='#'+P[col].slice(1).match(/../g).map((v,i)=>Math.round(parseInt(v,16)*(1-k)+[255,38,56][i]*k).toString(16).padStart(2,'0')).join('');}
 c.save();c.translate(j.head[0]*2,-j.head[1]*2);c.rotate(headTilt);c.scale(2*face,2);
 tintB(c,[[-5,-6],[1,-7],[5,-4],[5,0],[7,2],[5,3],[5,6],[1,8],[-3,6],[-5,2]],P.skin,c.globalAlpha);c.strokeStyle='#2b3035';c.lineWidth=.62;c.stroke();
 profileFacePlane(c,P);
 const hs=hairShape(P.hairStyle)||[[-5,2],[-6,-2],[-5,-6],[-1,-8],[3,-7],[5,-4],[1,-4],[-1,-2],[-3,-2],[-3,2]];
 tintB(c,hs,P.hair||(alt?'#24252a':'#292a2c'),c.globalAlpha);c.strokeStyle='#2b3035';c.lineWidth=.58;c.stroke();
 profileFaceDetails(c,P);c.restore();
 paintApprovedOperations(c,ops.slice(b),flashes);
}
