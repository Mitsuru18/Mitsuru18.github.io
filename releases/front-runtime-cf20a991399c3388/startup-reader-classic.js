(function(){"use strict";const M=Object.create(null);
M["normal/home-runtime-data.js"]=(()=>{
// Generated from exact v83 runtime values. scripts/derive-home-data.mjs --check guards equality.
const ROOT_ADAPTATION_REVISION="jump-root-air-r55-v1";
const ROOT_ADAPTATION_CAP=46.50882871255205;
const HOME_COUNTRIES={"jp":{"name":"日本","city":"京都","count":13},"th":{"name":"タイ","city":"バンコク","count":13},"br":{"name":"ブラジル","city":"リオ","count":12},"kr":{"name":"韓国","city":"ソウル","count":13},"fr":{"name":"フランス","city":"パリ","count":12},"us":{"name":"アメリカ","city":"ニューヨーク","count":13},"cn":{"name":"中国","city":"上海","count":12},"nl":{"name":"オランダ","city":"アムステルダム","count":12},"mm":{"name":"ミャンマー","city":"ヤンゴン","count":12},"ph":{"name":"フィリピン","city":"マニラ","count":12},"ng":{"name":"ナイジェリア","city":"カノ","count":12}};

return Object.freeze({ROOT_ADAPTATION_REVISION,ROOT_ADAPTATION_CAP,HOME_COUNTRIES});})();
M["normal/battle-runtime-catalog.js"]=(()=>{
// Exact supported historical/public ID sets; not a plugin registry.
const PUBLIC_MAIN_IDS=["jab","frontkick","cross","hook","roundkick","sidekick","lowkick","knee","highkick","spinkick","jumpkick","crouchpunch","crouchlowkick","crouch","jump","guard","sway","horizontalelbow","pushkick","dutchlow","elbow","bolopunch","spear","axekick","midguard","lowguard","bodyuppercut","uppercut","stepfrontkick","push"];
const CUP_IDS=["jab","frontkick","cross","hook","roundkick","sidekick","lowkick","knee","highkick","spinkick","jumpkick","crouchpunch","crouchlowkick","crouch","jump","guard","sway","uppercut","backfist","hammerfist","backkick","flyingknee","horizontalelbow","pushkick","dutchlow","elbow","bolopunch","spear","axekick","midguard","lowguard","bodyuppercut","stepfrontkick","push"];

return Object.freeze({PUBLIC_MAIN_IDS,CUP_IDS});})();
M["normal/battle-runtime-contract.js"]=(()=>{
const {ROOT_ADAPTATION_REVISION,ROOT_ADAPTATION_CAP}=M["normal/home-runtime-data.js"];
const {PUBLIC_MAIN_IDS,CUP_IDS}=M["normal/battle-runtime-catalog.js"];
const BATTLE_REVISIONS=Object.freeze({PUBLIC:'wfj-public-v71-guard0',V73:'wfj-frontkick-r9r1-guard0-r1',V74:'wfj-jump-r55-front57-guard0-r1',V75:'wfj-axe-r37-source-rate-1693354-v1',V76:'wfj-backfist-v75-r37-body3x-r1',V85:'wfj-sweep-r49-fixed3d-r1',V86:'wfj-dutchlow-r20-fixed3d-r1',V87:'wfj-dutchlow-r23-forward-return-r1',V91:'wfj-jump-split-v87-r2',V92:'wfj-pushkick-fulltrace-v92-r1',V93:'wfj-spear-dwl-v93-r1',V94:'wfj-cross-r5d-v94-r1',V96:'wfj-hook-r5-v96-r1',CUP_CURRENT:'wfj-flyingknee-air30-v98-r1',CURRENT:'wfj-hammer-r2-v97-r1'});
const COMBAT_RULES_REVISION='wfj-guard-impact0-v71';
class UnsupportedBattleRuntime extends Error {constructor(reason){super('保存した試合の方式を確認できないため、変更せず停止しました。 '+reason);this.name='UnsupportedBattleRuntime';this.saveProtectionFailure=true;this.invalidSaveGuard=true;this.unsupportedBattleRuntime=true;}}
const fail=s=>{throw new UnsupportedBattleRuntime(s)},own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
const fields=['battleRuntimeRevision','battleRuntimeContext','combatRulesRevision'];
const RECEIVE_REGISTRATION='axe-receive-registered-envelope-v1';
function validAxeFloorRegistration(v){
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 for(const k of['lift','rawFootOutlineMinY','registeredFootOutlineMinY','rasterMargin','artToJointOffset','horizontalRootDelta'])if(!Number.isFinite(v[k]))return false;
 if(v.lift<0||v.rasterMargin<0||v.artToJointOffset!==0||v.horizontalRootDelta!==0)return false;
 return v.revision===undefined?v.kind==='inferred whole-pose centered-outline registration'&&!own(v,'inheritedResidual'):v.revision===RECEIVE_REGISTRATION&&v.kind==='typed inherited registered receive envelope'&&Number.isFinite(v.inheritedResidual)&&v.inheritedResidual>=0;
}

// Interior fixed3D return frames have no source sample index. This closed
// generated shape is also captured on repeated hits (including at returnQ=0).
// Keep source-indexed poses and every existing vector/foot check unchanged.
function validGeneratedSweepReturn(p){
 if(p.generated!==true||p.rawObserved!==false||p.geometryKnown!==true||p.registeredInEngine!==true)return false;
 const returning=p.reaction==='fixed3D-return'&&Number.isFinite(p.reactionQ)&&p.reactionQ>=0&&p.reactionQ<1&&Number.isFinite(p.duration)&&p.duration>0&&p.duration<=.2+1e-9&&Number.isFinite(p.reachViolation)&&p.reachViolation>=0;
 const terminal=p.sourceIndex===114&&p.reaction==='fixed3D-return'&&p.reactionQ===1&&p.reachViolation===0&&p.duration===undefined;
 const c=p.clock,s=p.sample,clock=c&&c.entryReturnValidated===true&&Number.isFinite(c.elapsed)&&c.elapsed>=0&&Number.isFinite(c.total)&&c.total>0&&c.elapsed<=c.total+1e-9&&Number.isFinite(c.sourceTime);
 const entry=clock&&p.join==='entry'&&Number.isInteger(s)&&s>=0&&s<=20&&Math.abs(p.sourceIndex-(-1-s/20))<1e-9&&c.stage==='entry'&&c.index===0&&c.phase==='windup';
 const exit=clock&&p.join==='return'&&Number.isInteger(s)&&s>=0&&s<=30&&Math.abs(p.sourceIndex-(113+s/30))<1e-9&&['return','done'].includes(c.stage)&&c.index===112&&['recovery','done'].includes(c.phase);
 if(!(p.sourceIndex===null&&returning)&&!terminal&&!entry&&!exit)return false;
 for(const side of ['support','strike'])for(const [joint,index]of [['heel',0],['toe',1]]){const a=p.joints?.[side+'_'+joint],b=p.feet?.[side]?.profile?.[index];if(!Array.isArray(a)||!Array.isArray(b)||a.length!==2||b.length!==3||a.some((v,i)=>Math.abs(v-b[i])>1e-9))return false;}
 return true;
}
function validSweepPose(p){if(!p||!p.rig3D||!p.joints||!p.feet||(!Number.isFinite(p.sourceIndex)||p.sourceIndex<0||p.sourceIndex>112)&&!validGeneratedSweepReturn(p))return false;const names=['center','chest','head',...['support','strike'].flatMap(s=>['hip','knee','ankle','heel','toe'].map(n=>s+'_'+n)),...['near','far'].flatMap(s=>['shoulder','elbow','wrist','hand'].map(n=>s+'_'+n))];for(const n of names)if(!Array.isArray(p.rig3D[n])||p.rig3D[n].length!==3||!p.rig3D[n].every(Number.isFinite)||!Array.isArray(p.joints[n])||p.joints[n].length!==2||!p.joints[n].every(Number.isFinite))return false;for(const s of['support','strike'])for(const k of['profile','vertices'])if(!Array.isArray(p.feet[s]?.[k])||p.feet[s][k].length!==(k==='profile'?5:10)||p.feet[s][k].some(v=>!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite)))return false;return Number.isFinite(p.headTilt);}
function evidence(b,context,revision){
 const sweepDisabled=[BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)&&b.sweepEnabled===false&&b.fighters.every(f=>f.sweepEnabled===false);

 const ids=new Set(context==='normal'?([BATTLE_REVISIONS.V76,BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)?[...PUBLIC_MAIN_IDS,'backfist']:PUBLIC_MAIN_IDS):CUP_IDS);
 if([BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision))ids.add('forwardjumpkick');
 const visit=(x,path='battle')=>{if(!x||typeof x!=='object')return;for(const[k,v]of Object.entries(x)){
  if(sweepDisabled&&(v==='crouchlowkickR50'||k==='motionVariant'&&v==='sweep-r50'||['sweepReaction','sweepKOEntry','sweepEntry','sweepRecoveryPolicy','finishSweepKO'].includes(k)))fail('disabled sweep contains generated sweep state');
  const sweepMarker=[BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)&&x===b&&k==='sweepRuntimeRevision'&&v==='sweep-fixed3d-r49-v1';
  if(k==='dutchlowEntry'&&(![BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)||!/^battle\.fighters\.[01]\.(action|interruptedStrike\.action)$/.test(path)))fail('Dutch plan conflicts with runtime or path');
  if(/^sweep/.test(k)&&![BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision))fail('sweep evidence conflicts with preserved whole runtime');
  const jumpMarker=[BATTLE_REVISIONS.V74,BATTLE_REVISIONS.V75,BATTLE_REVISIONS.V76,BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)&&((k==='entrySupportRevision'&&/\.(jumpContext|entryContext)$/.test(path)&&v==='jump-entry-foot-angle-r51-v1')||(k==='revision'&&/\.rootAdaptation$/.test(path)&&v===ROOT_ADAPTATION_REVISION));
  const axePath=/^battle\.fighters\.[01]\.(axeDisplay\.registrationHandoff(?:\.sourceFloorRegistration)?|axeLast\.floorRegistration|axeHandoff\.from\.floorRegistration)$/.test(path);
  const axeMarker=[BATTLE_REVISIONS.V75,BATTLE_REVISIONS.V76,BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)&&axePath&&k==='revision'&&v==='axe-receive-registered-envelope-v1';
  if(![BATTLE_REVISIONS.V75,BATTLE_REVISIONS.V76,BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)&&/^axe[A-Z]/.test(k))fail('new axe evidence conflicts with previous whole runtime');
  if(k==='axeApproach'&&(![BATTLE_REVISIONS.V75,BATTLE_REVISIONS.V76,BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)||!/^battle\.fighters\.[01]$/.test(path)||!v||!Number.isFinite(v.distance)||v.distance<=0||![1,-1].includes(v.facing)))fail('invalid axe approach target');
  if(k==='axeBattleRevision')fail('historical axe prototype cannot be relabelled');
  if(k==='registrationHandoff'&&(![BATTLE_REVISIONS.V75,BATTLE_REVISIONS.V76,BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)||!/^battle\.fighters\.[01]\.axeDisplay$/.test(path)||!v||v.revision!=='axe-receive-registered-envelope-v1'||!Number.isFinite(v.inheritedResidual)||v.inheritedResidual<0||!Number.isFinite(v.sourceClock)||!Number.isFinite(v.sourceSimTime)||!validAxeFloorRegistration(v.sourceFloorRegistration)))fail('invalid axe registration snapshot');
  if([BATTLE_REVISIONS.V75,BATTLE_REVISIONS.V76,BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)&&k==='floorRegistration'&&/^battle\.fighters\.[01]\.(axeLast|axeHandoff\.from)$/.test(path)&&!validAxeFloorRegistration(v))fail('invalid axe floor registration');
  if(![BATTLE_REVISIONS.V76,BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)&&(/^backfist/.test(k)))fail('BF evidence conflicts with preserved whole runtime');
  if(/revision|runtime/i.test(k)&&!fields.includes(k)&&!jumpMarker&&!axeMarker&&!sweepMarker)fail('unknown/conflicting marker '+path+'.'+k);
  if(fields.includes(k)&&x!==b)fail('runtime fields belong to the whole battle');
  if(k==='techniques'&&Array.isArray(v)&&v.some(id=>!ids.has(id)))fail('foreign equipment');
  if(k==='technique'&&typeof v==='string'&&!ids.has(v)&&!([BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)&&v==='crouchlowkickR50')&&!([BATTLE_REVISIONS.V73,BATTLE_REVISIONS.V74,BATTLE_REVISIONS.V75,BATTLE_REVISIONS.V76,BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)&&v==='frontkickLegacy')&&!([BATTLE_REVISIONS.V74,BATTLE_REVISIONS.V75,BATTLE_REVISIONS.V76,BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)&&v==='jumpkick101'))fail('foreign technique '+v);
  if(revision===BATTLE_REVISIONS.PUBLIC&&(k==='frontkickVariantProof'||k==='variantProof'||v==='frontkickLegacy'||k==='motionVariant'&&['approved-57','legacy-close'].includes(v)))fail('current frontkick evidence conflicts with public runtime');
  if(v&&typeof v==='object')visit(v,path+'.'+k);
 }};visit(b);
 if([BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)){if((!sweepDisabled&&(b.sweepEnabled!==true||b.fighters.some(f=>f.sweepEnabled!==true)))||b.sweepRuntimeRevision!=='sweep-fixed3d-r49-v1')fail('missing sweep runtime evidence');for(const f of b.fighters){for(const a of[f.action,f.interruptedStrike?.action])if(a?.technique==='crouchlowkickR50'&&(!f.techniques.includes('crouchlowkick')||a.publicSkillId!=='crouchlowkick'||a.motionVariant!=='sweep-r50'))fail('unowned sweep alias');for(const r of[f.sweepReaction,f.sweepKOEntry])if(r){if(!Number.isFinite(r.createdTime)||!Number.isInteger(r.createdTick)||!Number.isFinite(r.rootX)||![1,-1].includes(r.facing)||!validSweepPose(r.pose))fail('invalid sweep capture');if(r.deadline!==undefined&&(!Number.isFinite(r.deadline)||r.deadline<r.createdTime))fail('invalid sweep return deadline');}}}

 for(const f of b.fighters){const a=f.action;if(a?.technique==='frontkickLegacy'&&!([BATTLE_REVISIONS.V73,BATTLE_REVISIONS.V74,BATTLE_REVISIONS.V75,BATTLE_REVISIONS.V76,BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)&&a.skillId==='frontkick'&&a.motionVariant==='legacy-close'&&f.techniques.includes('frontkick')))fail('unowned/invalid legacy alias');}
 for(const f of b.fighters)for(const a of[f.action,f.interruptedStrike?.action]){if(!a)continue;if([BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)&&(a.technique==='forwardjumpkick'||a.technique==='jumpkick'&&(!f.techniques.includes('jumpkick')||a.publicSkillId!==undefined)))fail('unresolved or unowned split jump action');const c=a.contactLimit?.jumpContext;if(a.technique==='jumpkick101'){
  if(![BATTLE_REVISIONS.V74,BATTLE_REVISIONS.V75,BATTLE_REVISIONS.V76,BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)||!f.techniques?.includes([BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)?'forwardjumpkick':'jumpkick')||a.publicSkillId!==([BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)?'forwardjumpkick':'jumpkick')||a.motionVariant!=='approved101-experimental')fail('unowned/conflicting new jump');
  if(c?.entrySupportRevision!=='jump-entry-foot-angle-r51-v1'||c.style!=='legacy'||!Number.isFinite(c.entryRootOffset)||!Number.isFinite(c.entryReachLowerBound)||c.entryReachLowerBound<=0||!Array.isArray(c.entryPrefixBounds)||c.entryPrefixBounds.length!==2||!c.entryPrefixBounds.every(Number.isFinite)||c.entryPrefixBounds[0]>c.entryPrefixBounds[1])fail('invalid jump entry context');
  for(const j of[c.entrySnapshot,c.exitSnapshot])if(!j||Object.values(j).some(q=>!Array.isArray(q)||q.length!==2||!q.every(Number.isFinite)))fail('invalid jump rig snapshot');
  if(c.rootAdaptation?.revision!==ROOT_ADAPTATION_REVISION||!Number.isFinite(c.rootAdaptation.amount)||c.rootAdaptation.amount<0||c.rootAdaptation.amount>ROOT_ADAPTATION_CAP||!Number.isFinite(a.jumpRootStartX)||!Number.isFinite(a.jumpRootApplied))fail('invalid fixed jump root plan');
 }else if(c!==undefined)fail('jump context on a different action');
 if(a.technique==='jumpkick'&&a.motionVariant!==undefined)fail('old jump has conflicting variant');
 }

}
const dutchJointKeys=['center','chest','head','support_hip','support_knee','support_ankle','strike_hip','strike_knee','strike_ankle'];
function validDutchEntry(e){return !!e&&typeof e==='object'&&!Array.isArray(e)&&Object.keys(e).sort().join(',')===['wallRangeStart','plannedStep','joints','gap','face','defFace'].sort().join(',')&&[e.face,e.defFace].every(x=>x===1||x===-1)&&Number.isFinite(e.plannedStep)&&e.plannedStep>=0&&e.plannedStep<=12&&Number.isFinite(e.gap)&&e.gap>=0&&e.gap<=400&&Array.isArray(e.wallRangeStart)&&e.wallRangeStart.length===2&&e.wallRangeStart.every(Number.isFinite)&&Math.abs(e.wallRangeStart[1]-e.wallRangeStart[0]-368)<1e-7&&!!e.joints&&Object.keys(e.joints).sort().join(',')===dutchJointKeys.slice().sort().join(',')&&Object.values(e.joints).every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<1000));}
function validateDutch(b,revision){for(const f of b.fighters){for(const a of[f.action,f.interruptedStrike?.action]){if(!a||a.technique!=='dutchlow')continue;if(![BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision)){if(own(a,'dutchlowEntry'))fail('new Dutch action in preserved runtime');continue;}if(!validDutchEntry(a.dutchlowEntry)||!Number.isFinite(a.elapsed)||a.elapsed<0||a.elapsed>.9+1e-7||![1,-1].includes(a.facing)||!Number.isFinite(a.stepTarget)||a.stepTarget!==a.dutchlowEntry.plannedStep||!Number.isFinite(a.stepApplied)||a.stepApplied<0||a.stepApplied>a.stepTarget+1e-7)fail('invalid Dutch immutable entry');if(a.contactLimit){if(JSON.stringify(a.contactLimit.entry)!==JSON.stringify(a.dutchlowEntry)||a.contactLimit.stepApplied!==a.stepApplied)fail('mixed Dutch action plan');}else if(a.elapsed!==0||a.stepApplied!==0)fail('missing Dutch contact context');}}}
function validateHistory(b,revision){if(!own(b,'backfistObservedHistory'))return;if(![BATTLE_REVISIONS.V76,BATTLE_REVISIONS.V85,BATTLE_REVISIONS.V86,BATTLE_REVISIONS.V87,BATTLE_REVISIONS.V91,BATTLE_REVISIONS.V92,BATTLE_REVISIONS.V93,BATTLE_REVISIONS.V94,BATTLE_REVISIONS.V96,BATTLE_REVISIONS.CURRENT,BATTLE_REVISIONS.CUP_CURRENT].includes(revision))fail('history conflicts with runtime');const h=b.backfistObservedHistory;if(h?.version!==1||!Array.isArray(h.entries)||h.entries.length!==2)fail('unsupported observation history');for(const x of h.entries){if(x===null)continue;if(!x||x.technique!=='backfist'||!Number.isInteger(x.actionStartedTick)||!Number.isFinite(x.time)||!Number.isFinite(x.elapsed)||!x.receiver||!Array.isArray(x.receiver.techniques)||!x.clock||!Array.isArray(x.clock.fighters)||x.clock.fighters.length!==2||x.clock.fighters.some(f=>!Number.isFinite(f.speed)))fail('malformed observation history');}}
function resolveBattleRuntime(b,context,{legacyEnvelope=null}={}){
 if(!b||!['normal','tournament'].includes(context)||!Array.isArray(b.fighters)||b.fighters.length!==2)fail('missing battle/context');
 let revision=b.battleRuntimeRevision;
 if(revision===undefined){if(fields.slice(1).some(k=>own(b,k)))fail('incomplete runtime');
  if(context==='normal'?legacyEnvelope!=='public-main-v70-v71':!['public-cup-schema1','public-cup-schema2'].includes(legacyEnvelope))fail('unmarked battle lacks explicit public envelope');revision=BATTLE_REVISIONS.PUBLIC;
 }else if(!Object.values(BATTLE_REVISIONS).includes(revision)||b.battleRuntimeContext!==context||b.combatRulesRevision!==COMBAT_RULES_REVISION)fail('unknown or conflicting runtime/context/rules');
 if(context==='normal'&&revision===BATTLE_REVISIONS.CUP_CURRENT)fail('cup-only revision in normal context');
 evidence(b,context,revision);validateHistory(b,revision);validateDutch(b,revision);return Object.freeze({revision,context,rules:COMBAT_RULES_REVISION,legacyUnmarked:b.battleRuntimeRevision===undefined});
}
function stampBattleRuntime(b,context,revision=BATTLE_REVISIONS.CURRENT){
 if(!Object.values(BATTLE_REVISIONS).includes(revision)||!['normal','tournament'].includes(context))fail('invalid stamp');
 if(fields.some(k=>own(b,k))){const existing=resolveBattleRuntime(b,context);if(existing.revision!==revision)fail('cannot replace a whole-battle revision');return b;}
 const n={...b,battleRuntimeRevision:revision,battleRuntimeContext:context,combatRulesRevision:COMBAT_RULES_REVISION};resolveBattleRuntime(n,context);
 b.battleRuntimeRevision=revision;b.battleRuntimeContext=context;b.combatRulesRevision=COMBAT_RULES_REVISION;return b;
}
function bindHistoricalPublic(b,context,legacyEnvelope){const r=resolveBattleRuntime(b,context,{legacyEnvelope});if(r.legacyUnmarked)stampBattleRuntime(b,context,r.revision);return b;}
function assertCupRuntimeState(s,{bindPublic=false}={}){
 if(!s||typeof s!=='object'||![1,2,3,4].includes(s.schema))fail('unsupported cup envelope');
 if(fields.some(k=>own(s,k)))fail('runtime is not an envelope version');
 if(s.schema!==4&&[s.profile,s.legacyProfile,...(s.run?.entrants??[])].some(p=>['known','equipped'].some(k=>Array.isArray(p?.[k])&&p[k].includes('forwardjumpkick'))))fail('new jump cup ownership needs schema4');
 if(s.battle){const envelope=s.schema===1?'public-cup-schema1':s.schema===2?'public-cup-schema2':null;resolveBattleRuntime(s.battle,'tournament',{legacyEnvelope:envelope});if(bindPublic)bindHistoricalPublic(s.battle,'tournament',envelope);}return s;
}
function assertMainRuntimeState(s,{bindPublic=false}={}){
 if(!s||typeof s!=='object'||![1,2,3,4,5,6,7,8,9,10,11].includes(s.version))fail('unsupported main envelope');
 if(fields.some(k=>own(s,k)))fail('runtime is not an envelope version');
 if(s.version!==11&&['known','equipped','pendingDemos'].some(k=>Array.isArray(s[k])&&s[k].includes('forwardjumpkick')))fail('new jump ownership needs version11');
 if(s.pendingResult?.battle){const b=s.pendingResult.battle;if(b.battleRuntimeRevision===undefined&&s.version!==9)fail('unmarked main outside public envelope');resolveBattleRuntime(b,'normal',{legacyEnvelope:'public-main-v70-v71'});if(bindPublic)bindHistoricalPublic(b,'normal','public-main-v70-v71');}return s;
}
function preflightMainRuntimeRaw(raw){if(raw==null)return;let s;try{s=JSON.parse(raw);}catch{return;}assertMainRuntimeState(s);}

return Object.freeze({BATTLE_REVISIONS,COMBAT_RULES_REVISION,UnsupportedBattleRuntime,resolveBattleRuntime,stampBattleRuntime,bindHistoricalPublic,assertCupRuntimeState,assertMainRuntimeState,preflightMainRuntimeRaw});})();
M["normal/main-save-guard.js"]=(()=>{
const {preflightMainRuntimeRaw}=M["normal/battle-runtime-contract.js"];
// The historical main key stays in place. A verified recovery journal protects
// its last committed state from pre-upgrade tabs which cannot honor new locks.
// Caller holds world-fighter-main:<key> for mutations. No clock-based ordering.
const mainGuardKey=key=>key+':growth-save-guard-r1';
const rawValue=x=>x===null||typeof x==='string';
const failure=(message,invalidSaveGuard=false)=>Object.assign(Error(message),{saveProtectionFailure:true,invalidSaveGuard});
function readRecord(storage,key){const text=storage.getItem(mainGuardKey(key));if(text===null)return null;let r;try{r=JSON.parse(text);}catch{throw failure('Invalid save protection journal',true);}if(!r||![1,2].includes(r.rule)||!Number.isSafeInteger(r.revision)||r.revision<0||!rawValue(r.committed)||!rawValue(r.previous)||!Array.isArray(r.forks)||!r.forks.every(f=>f&&rawValue(f.raw)&&typeof f.reason==='string')||(r.pending!==null&&(!r.pending||!rawValue(r.pending.next))))throw failure('Invalid save protection journal',true);preflightMainRuntimeRaw(r.committed);if(r.pending)preflightMainRuntimeRaw(r.pending.next);return r;}
function writeRecord(storage,key,r){if(!Number.isSafeInteger(r.revision)||r.revision<0)throw failure('Save protection revision overflow');const text=JSON.stringify(r);try{storage.setItem(mainGuardKey(key),text);}catch(e){if(storage.getItem(mainGuardKey(key))!==text)throw Object.assign(e,{saveProtectionFailure:true});}if(storage.getItem(mainGuardKey(key))!==text)throw failure('Save protection journal was not stored');return r;}
function writeMain(storage,key,raw){if(raw===null)storage.removeItem(key);else storage.setItem(key,raw);if(storage.getItem(key)!==raw)throw failure('Main save write was not confirmed');}
function fork(r,raw,reason){if(raw===r.committed||r.forks.some(f=>f.raw===raw))return false;r.forks.push({raw,reason});return true;}
// Read-only: tournament reads never repair/write the main key or journal.
function readGuardedMain(storage,key){preflightMainRuntimeRaw(storage.getItem(key));const r=readRecord(storage,key);return r?r.committed:storage.getItem(key);}
function mainGuardStatus(storage,key){const r=readRecord(storage,key);return r?structuredClone(r):null;}
function preserveIncomingMain(storage,key,raw){if(!rawValue(raw))throw failure('Invalid incoming raw save');preflightMainRuntimeRaw(raw);preflightMainRuntimeRaw(storage.getItem(key));const r=readRecord(storage,key);if(!r||raw===r.committed||raw===r.previous||raw===r.pending?.next)return false;const next=structuredClone(r);if(!fork(next,raw,'older-tab-event'))return false;next.revision++;writeRecord(storage,key,next);return true;}
// Recovery never awards an interrupted proposal. Both it and a different old
// tab's raw branch are retained before replacing the shared key.
function recoverGuardedMain(storage,key){preflightMainRuntimeRaw(storage.getItem(key));let r=readRecord(storage,key);if(!r)return storage.getItem(key);const current=storage.getItem(key),next=structuredClone(r);let changed=false;if(next.pending){changed=fork(next,next.pending.next,'interrupted-proposal')||changed;next.pending=null;changed=true;}if(current!==next.committed){fork(next,current,'older-tab-write');changed=true;}if(changed){next.revision++;r=writeRecord(storage,key,next);}if(current!==r.committed)writeMain(storage,key,r.committed);return r.committed;}
function writeGuardedMain(storage,key,expected,nextRaw){if(!rawValue(expected)||!rawValue(nextRaw))throw failure('Invalid raw save');preflightMainRuntimeRaw(expected);preflightMainRuntimeRaw(nextRaw);preflightMainRuntimeRaw(storage.getItem(key));let r=readRecord(storage,key);if(!r){if(storage.getItem(key)!==expected)throw Object.assign(Error('Stale main save'),{staleSave:true});r=writeRecord(storage,key,{rule:2,revision:0,committed:expected,previous:null,pending:null,forks:[]});}if(r.committed!==expected)throw Object.assign(Error('Stale protected main save'),{staleSave:true});if(r.rule===1)r=writeRecord(storage,key,{...r,rule:2,revision:r.revision+1});recoverGuardedMain(storage,key);r=readRecord(storage,key);if(r.committed!==expected)throw Object.assign(Error('Stale protected main save'),{staleSave:true});if(nextRaw===r.committed)return true;
 const prepared={...r,revision:r.revision+1,pending:{next:nextRaw}};writeRecord(storage,key,prepared);
 try{writeMain(storage,key,nextRaw);writeRecord(storage,key,{...prepared,revision:prepared.revision+1,previous:r.committed,committed:nextRaw,pending:null});return true;}catch(e){
  // Do not erase a distinct old-tab branch. An interrupted proposal remains in
  // the durable journal and is quarantined on recovery, never paid on reload.
  try{const latest=readRecord(storage,key);if(latest?.committed===r.committed&&storage.getItem(key)===nextRaw)writeMain(storage,key,r.committed);}catch{}
  throw Object.assign(e,{saveProtectionFailure:true});
 }
}

return Object.freeze({mainGuardKey,readGuardedMain,mainGuardStatus,preserveIncomingMain,recoverGuardedMain,writeGuardedMain});})();
M["normal/save-profile.js"]=(()=>{
// Keep the historical production key. Explicit QA URLs never read that key.
const PUBLIC_SAVE_KEY='world-fighter-journey-v1';
function saveProfileFor(location){const p=new URLSearchParams(location?.search??'');const qa=p.get('wfj-qa')==='v18';const allowed=['reset','combat','clear','skills','newgame','legacy','expansion'];const scenario=allowed.includes(p.get('scenario'))?p.get('scenario'):'reset';return{qa,scenario,key:qa?PUBLIC_SAVE_KEY+':isolated-qa-v18:'+scenario:PUBLIC_SAVE_KEY};}
const SAVE_PROFILE=saveProfileFor(globalThis.location);
const ACTIVE_SAVE_KEY=SAVE_PROFILE.key;

return Object.freeze({PUBLIC_SAVE_KEY,saveProfileFor,SAVE_PROFILE,ACTIVE_SAVE_KEY});})();
M["normal/startup-selection.js"]=(()=>{
const {readGuardedMain,mainGuardKey}=M["normal/main-save-guard.js"];
const {assertMainRuntimeState,resolveBattleRuntime,BATTLE_REVISIONS}=M["normal/battle-runtime-contract.js"];
const {saveProfileFor}=M["normal/save-profile.js"];
const stop=message=>{throw Object.assign(Error(message),{saveProtectionFailure:true,unsupportedBattleRuntime:true});};
// Only the existing strict readers run here. No migration, binding, recovery,
// reset, backup, write, engine import or reward is performed by the planner.
function captureStartupPlan(storage,where){
 const key=saveProfileFor(where).key,guardKey=mainGuardKey(key),raw=storage.getItem(key),journal=storage.getItem(guardKey);
 const readonly=Object.freeze({getItem:k=>storage.getItem(k)}),committed=readGuardedMain(readonly,key);
 let revision=BATTLE_REVISIONS.CURRENT;
 if(committed!==null){let state;try{state=JSON.parse(committed);}catch{stop('保存記録を確認できないため、変更せず停止しました。');}assertMainRuntimeState(state);
  if(state.pendingResult?.battle)revision=resolveBattleRuntime(state.pendingResult.battle,'normal',{legacyEnvelope:'public-main-v70-v71'}).revision;
 }
 const plan=Object.freeze({key,guardKey,raw,journal,committed,revision});assertStartupPlanUnchanged(storage,plan);return plan;
}
function assertStartupPlanUnchanged(storage,plan){
 if(storage.getItem(plan.key)!==plan.raw||storage.getItem(plan.guardKey)!==plan.journal)stop('読込中に記録が更新されました。記録を消さず再読込してください。');
 if(readGuardedMain(Object.freeze({getItem:k=>storage.getItem(k)}),plan.key)!==plan.committed)stop('読込中に保護記録が更新されました。記録を消さず再読込してください。');
 return true;
}

return Object.freeze({captureStartupPlan,assertStartupPlanUnchanged});})();
Object.defineProperty(globalThis,"__wfjVerifiedStartupPlanner",{value:M["normal/startup-selection.js"],configurable:true});})();
