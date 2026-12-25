import{alignSupportTransfer,recoveryTailIndex}from'./support-transfer.js';
import{registerFloor}from'./floor-registration.js';
// Axe lifecycle. CORE is the approved 25-frame 3D trace (rig39); source evidence is never edited here.
import{CORE,TAIL}from'./data.js';import{paint}from'./body-parts.js';import{axeDirectKO}from'./direct-ko.js';
export const DT=1001/30000,AXE_SOURCE_RATE=1.693354;
// Approved timing (rig39): the technique-definition phases the trace was
// warped to (REPRODUCE 15-18). AXE_SOURCE_TIMING keeps its export shape; the
// traced gameTime axis is the warped source timeline, so the two agree.
export const AXE_TIMING=Object.freeze({windup:.64,active:.18,recovery:.64});
export const AXE_SOURCE_TIMING=Object.freeze({windup:.64,active:.18,recovery:.64});
export const AXE_TOTAL=1.46;
const clone=structuredClone,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*x*(10+x*(-15+6*x))},add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mix=(a,b,q)=>a.map((x,i)=>x+(b[i]-x)*q),len=a=>Math.hypot(...a);
const shift=(j,dx,dy=0)=>Object.fromEntries(Object.entries(j).map(([k,p])=>[k,[p[0]+dx,p[1]+dy]]));
function vector(a,b,q,L=null,hint=null){const aa=Math.atan2(a[1],a[0]),bb=Math.atan2(b[1],b[0]),raw=Math.atan2(Math.sin(bb-aa),Math.cos(bb-aa)),ref=hint?Math.atan2(Math.sin(Math.atan2(hint[1],hint[0])-aa),Math.cos(Math.atan2(hint[1],hint[0])-aa)):raw,delta=raw+2*Math.PI*Math.round((ref-raw)/(2*Math.PI)),angle=aa+delta*q,l=L??len(a)+(len(b)-len(a))*q;return[l*Math.cos(angle),l*Math.sin(angle)]}
export function blendRig(a,b,q,hint=null){q=clamp(q);if(q===0)return clone(a);if(q===1)return clone(b);const j={center:mix(a.center,b.center,q)};for(const[x,y,L]of[['center','chest',30],['chest','head',14]])j[y]=add(j[x],vector(sub(a[y],a[x]),sub(b[y],b[x]),q,L,hint?sub(hint[y],hint[x]):null));for(const s of['strike','support']){j[s+'_hip']=add(j.center,vector(sub(a[s+'_hip'],a.center),sub(b[s+'_hip'],b.center),q));for(const[x,y,L]of[['hip','knee',26],['knee','ankle',25]])j[s+'_'+y]=add(j[s+'_'+x],vector(sub(a[s+'_'+y],a[s+'_'+x]),sub(b[s+'_'+y],b[s+'_'+x]),q,L,hint?sub(hint[s+'_'+y],hint[s+'_'+x]):null));const u=vector(sub(a[s+'_toe'],a[s+'_heel']),sub(b[s+'_toe'],b[s+'_heel']),q,1),v=[-u[1],u[0]];j[s+'_heel']=add(j[s+'_ankle'],[-4*u[0]-3*v[0],-4*u[1]-3*v[1]]);j[s+'_toe']=add(j[s+'_heel'],u.map(x=>x*10.9));}for(const s of['near','far']){j[s+'_shoulder']=add(j.chest,vector(sub(a[s+'_shoulder'],a.chest),sub(b[s+'_shoulder'],b.chest),q));for(const[x,y]of[['shoulder','elbow'],['elbow','wrist'],['wrist','hand']])j[s+'_'+y]=add(j[s+'_'+x],vector(sub(a[s+'_'+y],a[s+'_'+x]),sub(b[s+'_'+y],b[s+'_'+x]),q,null,hint?sub(hint[s+'_'+y],hint[s+'_'+x]):null));}for(const s of['strike','support']){const lift=Math.max(0,-Math.min(j[s+'_heel'][1],j[s+'_toe'][1]));if(lift>0){for(const k of['ankle','heel','toe'])j[s+'_'+k][1]+=lift;const h=j[s+'_hip'],a=j[s+'_ankle'],v=sub(a,h),d=len(v),u=v.map(x=>x/d),old=sub(j[s+'_knee'],h),sign=Math.sign(v[0]*old[1]-v[1]*old[0])||1,along=(26*26-25*25+d*d)/(2*d),height=Math.sqrt(Math.max(0,26*26-along*along));j[s+'_knee']=add(h,[u[0]*along-u[1]*height*sign,u[1]*along+u[0]*height*sign]);}}return j;}
// Physical source R = rear/strike; names are not exchanged during handoffs.
export function physicalCommon(j){const r={center:j.center,chest:j.chest,head:j.head};for(const[a,b]of[['strike','support'],['support','strike']])for(const k of['hip','knee','ankle','heel','toe'])r[a+'_'+k]=j[b+'_'+k];for(const[a,b]of[['near','far'],['far','near']])for(const k of['shoulder','elbow','wrist','hand'])r[a+'_'+k]=j[b+'_'+k];return r;}
const REG=-CORE[0].joints.center[0]-2;
// Entry-drag fix (candidate, 2026-12-26): in the traced entry the strike
// foot's toe stays on the floor while it is carried forward ~56 units
// (elapsed 0-0.20) before rising. Lift the strike foot on a smooth arc
// over elapsed 0-0.22 (peak 9 units) so it steps/swings through the air
// instead of dragging; knee re-solved by IK with the same bend sign, so
// segment lengths (thigh 26 / shin 25) and proportions are unchanged.
// Poses at elapsed >= 0.22 (rise, contact, recovery) are untouched, as
// are timing and combat values.
function entryLift(j,t){
 if(t<=0||t>=0.22)return;
 const lift=9*Math.pow(Math.sin(Math.PI*t/0.22),0.55);
 for(const k of['strike_ankle','strike_heel','strike_toe'])j[k]=[j[k][0],j[k][1]+lift];
 const h=j.strike_hip,a=j.strike_ankle,v=sub(a,h),d=len(v),u=v.map(x=>x/d),old=sub(j.strike_knee,h),sign=Math.sign(v[0]*old[1]-v[1]*old[0])||1,along=(26*26-25*25+d*d)/(2*d),height=Math.sqrt(Math.max(0,26*26-along*along));
 j.strike_knee=add(h,[u[0]*along-u[1]*height*sign,u[1]*along+u[0]*height*sign]);
}
export function corePose(elapsed){const t=Math.max(0,Math.min(AXE_TOTAL,elapsed));let idx=0;while(idx<CORE.length-2&&CORE[idx+1].gameTime<=t)idx++;const a=CORE[idx],b=CORE[Math.min(CORE.length-1,idx+1)],span=(b.gameTime-a.gameTime)||1,q=Math.max(0,Math.min(1,(t-a.gameTime)/span));const joints=shift(blendRig(a.joints,b.joints,q),REG);entryLift(joints,t);return{joints,frameIndex:idx,sourceIndex:a.sourceIndex,sourceElapsed:a.videoTime+(b.videoTime-a.videoTime)*q-CORE[0].videoTime,sourceRate:AXE_SOURCE_RATE,total:AXE_TOTAL,stage:'APPROVED_3D_CORE'};}
// R32B typed, candidate-only receive registration. A snapshot without this
// marker keeps the historical path. The allowance is measured on the actual
// registered display pose at capture, not inferred from an older save.
const RECEIVE_REGISTRATION='axe-receive-registered-envelope-v1';
function receiveRegistration(j,weight,h){
 if(!h||h.revision!==RECEIVE_REGISTRATION||!Number.isFinite(h.inheritedResidual)||h.inheritedResidual<0)throw Error('Unsupported axe receive registration snapshot');
 const full=registerFloor(j),lift=Math.max(0,full.floorRegistration.lift-h.inheritedResidual)*Math.max(0,Math.min(1,weight));
 return{joints:Object.fromEntries(Object.entries(j).map(([k,p])=>[k,[p[0],p[1]+lift]])),floorRegistration:{...full.floorRegistration,kind:'typed inherited registered receive envelope',lift,registeredFootOutlineMinY:full.floorRegistration.rawFootOutlineMinY+lift,inheritedResidual:h.inheritedResidual,revision:RECEIVE_REGISTRATION}};
}
export function experimentPose(f,target){if(!f.axePrototype)return null;if(f.axeFinish)return f.axeFinish;
const motion=f.action?.technique==='axekick'?corePose(f.action.elapsed):{joints:physicalCommon(target),frameIndex:f.axeDisplay?.frameIndex??73,stage:'SYNTHETIC_TARGET'},s=f.axeDisplay;let j=motion.joints;
if(s){const age=Math.max(0,(f.motionTime||0)-s.startClock),q=ease(age/s.duration);if(s.kind==='receive'||!f.action){const b=physicalCommon(target);j=blendRig(s.from,b,q);}else j=blendRig(s.from,j,q,s.targetHint);}
const age=s?Math.max(0,(f.motionTime||0)-s.startClock):0,q=s?ease(age/s.duration):1,weight=s?(s.kind==='entry'?q:1-q):1;return{...motion,...(s?.kind==='receive'&&Object.hasOwn(s,'registrationHandoff')?receiveRegistration(j,weight,s.registrationHandoff):registerFloor(j,weight)),unregisteredJoints:j,clock:f.motionTime||0,displayKind:s?.kind??'core'};}
export function capture(f,p,kind){if(!p)return;f.axeDisplay={kind,from:clone(p.joints),frameIndex:p.frameIndex,startClock:f.motionTime||0,duration:kind==='receive'?.8008:.2/AXE_SOURCE_RATE};}
export function captureRegisteredReceive(f,p,simTime){
 if(!p?.joints||!p.floorRegistration)throw Error('Registered axe display pose required for new receive snapshot');
 const residual=registerFloor(p.joints).floorRegistration.lift;
 capture(f,p,'receive');
 f.axeDisplay.registrationHandoff={revision:RECEIVE_REGISTRATION,inheritedResidual:residual,sourceFloorRegistration:clone(p.floorRegistration),sourceClock:p.clock??f.motionTime??0,sourceSimTime:simTime};
}
export function rowFor(j,index=73){const row=clone(CORE[Math.min(73,Math.max(0,index))].row),p={},down=v=>[-v[0],-v[1]];for(const[a,b]of[['center','hip'],['chest','chest'],['head','head']])p[b]=down(j[a]);p.pelvis_region=p.hip;for(const[a,b]of[['strike','right'],['support','left']])for(const k of['hip','knee','ankle','heel','toe'])p[b+'_'+k]=down(j[a+'_'+k]);for(const[a,b]of[['near','right'],['far','left']])for(const k of['shoulder','elbow','wrist','hand'])p[b+'_'+(k==='hand'?'fist':k)]=down(j[a+'_'+k]);row.rig_application.character_points=p;for(const s of['right','left']){const h=p[s+'_heel'],t=p[s+'_toe'],a=p[s+'_ankle'],u=sub(t,h).map(x=>x/14),v=add(sub(h,a),u.map(x=>x*4)).map(x=>x/3);Object.assign(row.rig_application.foot_surface_projection[s],{applied_affine_u:u,applied_affine_v:v,applied_origin:a});}return row;}
export function paintExperiment(c,p){c.save();c.scale(-1,1);paint(c,rowFor(p.joints,p.frameIndex));c.restore();}
export function directKO(p,seconds){const raw=axeDirectKO(p.joints,seconds).joints;return{...p,...registerFloor(raw),unregisteredJoints:raw,stage:'SYNTHETIC_DIRECT_KO'};}
export function heelContact(a,d,gap,af=1,df=-1){const h=a.strike_heel,t=a.strike_toe,end=[h[0]+.25*(t[0]-h[0]),h[1]+.25*(t[1]-h[1])],head=[gap+d.head[0]*df,d.head[1]];let best=Infinity,point;for(let n=0;n<=32;n++){const p=[(h[0]+(end[0]-h[0])*n/32)*af,h[1]+(end[1]-h[1])*n/32],q=((p[0]-head[0])/5.5)**2+((p[1]-head[1])/7.6)**2;if(q<best){best=q;point=p}}return{reaches:best<=1,point,receiver:[head],radius:0,target:'head',geometry:'drawn heel-quarter sampled against baseline head ellipse; painter contour not certified',ellipseQ:best};}
