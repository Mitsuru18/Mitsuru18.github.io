import{JUMP_TIMING}from'./jump-approved-motion.js';
import{SWEEP_META}from'./sweep-candidate.js';
import{AXE_TIMING}from'./axe-prototype/runtime.js';
import {BACKFIST_META} from './backfist-prototype.js';
import {applyThreeTiming} from './approved-three-combat.js';
import {threeCombat,threePose,threeContact,threeInterrupted,threeReceiving,threeBlend,paintThreeCombat,HORIZONTAL_ELBOW_METADATA} from './approved-three-combat.js';
import{CHIN_UPPERCUT_TIMING}from'./chin-uppercut-motion.js';
import{BODY_UPPERCUT_TIMING}from'./body-uppercut-motion.js';
import{FOUR_TRACE_GAME_RANGE,isFourTrace}from'./four-trace-motion.js';
import{WORLD_STRIKES}from'./world-strikes.js';
import {SPIN_TIMING} from './spin-timing.js';
import{ACCEPTED_TIMING}from'./accepted-motion.js';
export const TECHNIQUES = [
 {id:'jab',target:'body',swayable:true,name:'パンチ',style:'ボクシング',type:'punch',power:8,range:85,cost:6,windup:.13,recovery:.28,learnCost:0},
 {id:'frontkick',target:'body',swayable:false,name:'キック',style:'空手',type:'kick',power:12,range:128,cost:10,windup:.24,recovery:.4,learnCost:0},
 {id:'cross',target:'head',swayable:true,name:'ストレート',style:'ボクシング',type:'punch',power:15,range:95,cost:11,windup:.2,recovery:.4,learnCost:60},
 {id:'hook',target:'head',swayable:true,name:'フック',style:'ボクシング',type:'punch',power:19,range:75,cost:14,windup:.26,recovery:.45,learnCost:80},
 {id:'roundkick',target:'body',swayable:false,name:'回し蹴り',style:'空手',type:'kick',power:20,range:137,cost:15,windup:.31,recovery:.46,learnCost:75},
 {id:'sidekick',target:'body',swayable:false,name:'横蹴り',style:'空手',type:'kick',power:22,range:145,cost:17,...ACCEPTED_TIMING.sidekick,learnCost:95},
 {id:'lowkick',target:'leg',swayable:false,name:'ローキック',style:'ムエタイ',type:'kick',power:12,range:116,cost:10,windup:0.15,active:0.24,recovery:0.42,learnCost:60},
 {id:'knee',target:'body',swayable:false,name:'膝蹴り',style:'ムエタイ',type:'kick',power:24,range:65,cost:17,...ACCEPTED_TIMING.knee,learnCost:95},
 {id:'highkick',target:'head',swayable:true,name:'上段蹴り',style:'テコンドー',type:'kick',power:25,range:85,cost:19,windup:.38,recovery:.52,learnCost:110},
 {id:'spinkick',target:'body',swayable:false,name:'後ろ回し蹴り',style:'テコンドー',type:'kick',power:27,range:152,cost:22,windup:SPIN_TIMING.windup,active:SPIN_TIMING.active,recovery:SPIN_TIMING.recovery,learnCost:130},
 {id:'jumpkick',target:'head',swayable:true,postureKind:'jump',name:'垂直ジャンプキック',style:'テコンドー',type:'kick',power:24,range:135,cost:21,windup:.40,active:.12,recovery:.56,learnCost:135,description:'跳び上がって頭部を蹴る。空中の攻撃中は脚部を回避するが、離陸と着地は無防備。'},
 {id:'crouchpunch',target:'body',swayable:false,postureKind:'crouch',name:'しゃがみボディーパンチ',style:'ボクシング',type:'punch',power:13,range:78,cost:10,windup:.25,active:.12,recovery:.36,learnCost:85,description:'低い姿勢から胴体へパンチ。攻撃中だけ頭部を回避する。胴体・脚部は守れない。'},
 {id:'crouchlowkick',target:'leg',swayable:false,postureKind:'crouch',name:'しゃがみ下段キック',style:'カポエイラ',type:'kick',power:16,range:112,cost:13,windup:.30,active:.12,recovery:.43,learnCost:95,description:'しゃがんで脚部を蹴る。攻撃中だけ頭部を回避する。立ち戻る間は無防備。'},
 {id:'crouch',postureKind:'crouch',name:'しゃがみ',style:'姿勢・回避',type:'evasion',power:0,range:0,cost:0,windup:.18,active:.28,recovery:.25,defenseCooldown:1.25,description:'頭を低くして頭部への打撃だけを回避。低くなる間と立ち戻り、胴体・脚部への攻撃には無防備。'},
 {id:'jump',postureKind:'jump',name:'ジャンプ',style:'姿勢・回避',type:'evasion',power:0,range:0,cost:0,windup:.14,active:.26,recovery:.42,defenseCooldown:1.45,description:'跳んで脚部への打撃だけを回避。離陸と着地、頭部・胴体への攻撃には無防備。'},
 {id:'guard',name:'上段ガード',style:'守備',type:'defense',power:0,range:0,cost:0,windup:.10,active:.42,recovery:.22,defenseCooldown:1.2,description:'頭部への打撃を両腕で受け、ダメージを約7割減らす。胴体・脚部への攻撃は防げない。'},
 {id:'sway',name:'スウェイ',style:'守備',type:'defense',power:0,range:0,cost:0,windup:.12,active:.30,recovery:.28,defenseCooldown:1.35,description:'上体を引いてパンチと上段蹴りを避ける。胴体・脚部への蹴りは避けられない。'}
];

TECHNIQUES.push(...Object.entries(WORLD_STRIKES).map(([id,m])=>({... (id==='horizontalelbow'?HORIZONTAL_ELBOW_METADATA:{}),id,name:m.name,target:m.target,type:['pushkick','dutchlow','axekick'].includes(id)?'kick':'punch',style:id==='horizontalelbow'?HORIZONTAL_ELBOW_METADATA.style:({pushkick:'散打',dutchlow:'ダッチキックボクシング',elbow:'ラウェイ',bolopunch:'ヤウヤン',spear:'ダンベ',axekick:'テコンドー'})[id],power:id==='horizontalelbow'?HORIZONTAL_ELBOW_METADATA.power:({pushkick:18,dutchlow:15,elbow:18,bolopunch:17,spear:19,axekick:25})[id],range:id==='horizontalelbow'?HORIZONTAL_ELBOW_METADATA.range:({pushkick:150,dutchlow:100,elbow:60,bolopunch:96,spear:94,axekick:80})[id],cost:id==='horizontalelbow'?HORIZONTAL_ELBOW_METADATA.cost:({pushkick:14,dutchlow:12,elbow:14,bolopunch:13,spear:15,axekick:20})[id],windup:m.windup,active:m.active,recovery:m.recovery,swayable:m.target==='head'&&id!=='axekick',manualEquip:true,description:id==='horizontalelbow'?HORIZONTAL_ELBOW_METADATA.description:({pushkick:'膝を畳んで足裏で胴体を押す。散打の打撃部分を横視点用に表現。投げは行わない。',dutchlow:'小さく踏み込んで脚部を蹴る。パンチ・ストレートと装備すると拳からローへつなぐ選択が増える。各技の消費・間合いは通常通り。',elbow:'腕を折り、肘を上から頭部へ振り下ろす近距離打撃。掴みや拘束は行わない。',bolopunch:'腕を下から斜めに振り上げる。ヤウヤンの角度のある腕技を横視点向けに簡略化したゲーム用表現。',spear:'後ろの主攻撃手を突き出し、反対手を前に残す。盾手は見た目の構えで、追加の自動防御はない。',axekick:'脚を高く上げ、踵を頭部へ上から落とす。上段ガードとしゃがみが有効。'})[id]})));
for(const t of TECHNIQUES)if(t.id==='sidekick')t.range=178;else if(t.id==='knee')t.range=175;

TECHNIQUES.push(
{id:'midguard',name:'中段ガード',style:'守備',type:'defense',power:0,range:0,cost:0,windup:.10,active:.42,recovery:.22,defenseCooldown:1.2,manualEquip:true,description:'両腕を胴体に寄せ、中段打撃のダメージを約7割軽減。頭部・脚部は守れない。'},
{id:'lowguard',name:'下段ガード',style:'守備',type:'defense',power:0,range:0,cost:0,windup:.10,active:.42,recovery:.22,defenseCooldown:1.2,manualEquip:true,description:'手前の脚を上げ、成立中だけ下段打撃を回避する。腕で脚をブロックしない。頭部・胴体、上げる途中と戻りは無防備。'});

// Provisional balance for independent R3 candidate; see BODY-UPPERCUT-R3.md.
TECHNIQUES.push({id:'bodyuppercut',target:'body',swayable:false,name:'ボディアッパー',style:'ボクシング',type:'punch',power:18,range:105,cost:14,...BODY_UPPERCUT_TIMING,learnCost:95,manualEquip:true,description:'沈み込みから胴体へ拳を打ち上げる。中段ガードで軽減。上段を狙う別技とは独立。承認済みR3の全65姿勢を使用。'});

// ID/power/SP/range follow the original local20-technique plan, not a prior public release.
TECHNIQUES.push({id:'uppercut',target:'head',swayable:true,name:'アッパー',style:'ボクシング',type:'punch',power:18,range:68,cost:13,...CHIN_UPPERCUT_TIMING,manualEquip:true,description:'腰と肩の回旋で右拳を顎の高さへ打ち上げる。上段ガードで軽減。中段のボディアッパーとは別技。承認済みR3の全43姿勢を使用。'});
// Four accepted-motion candidate ranges, root-gap geometry; power/cost/target/timing untouched.
for(const t of TECHNIQUES)if(isFourTrace(t.id))t.range=FOUR_TRACE_GAME_RANGE[t.id];

applyThreeTiming(TECHNIQUES);

// Internal motion variant only; never a purchasable/equippable second skill.
export const FRONTKICK_LEGACY=Object.freeze({...TECHNIQUES.find(t=>t.id==='frontkick'),id:'frontkickLegacy',range:128,skillId:'frontkick',motionVariant:'legacy-close'});

Object.assign(TECHNIQUES.find(t=>t.id==='axekick'),AXE_TIMING);
// R18 provisional PH rival lesson; manual equip and no retroactive grant.
TECHNIQUES.push({...BACKFIST_META,description:'返した拳で胴体を打ちます。中段ガードで軽減できます。'});

// Existing purchasable ID/stats; only new runtime motion/name/clock changes.
Object.assign(TECHNIQUES.find(t=>t.id==='crouchlowkick'),SWEEP_META,{description:'低い姿勢から脚を掃います。攻撃中だけ頭部を回避し、胴体と脚は無防備です。'});

// Independent public choice; raw101/core, power/SP and collision are unchanged.
TECHNIQUES.push({...TECHNIQUES.find(t=>t.id==='jumpkick'),id:'forwardjumpkick',name:'飛び込みジャンプキック',postureKind:undefined,...JUMP_TIMING,manualEquip:true,description:'斜め前へ飛び、頭部を蹴る。構え・間合い・壁際の開始条件を確認して使用し、垂直型へ自動切替しない。'});

// 押し出し (push, rig57): a non-strike two-handed shove. Damage is always 0;
// on contact it displaces the receiver (see PUSH_KNOCKBACK in engine.js).
// Type 'push' is its own type: it is not a strike (no reactive guard answers
// it, it cannot be swayed), and it equips into the 'other' slot via
// skillCategory. manualEquip like the other learned techniques. The motion
// is the hand-authored draft registered in APPROVED_2D (approved-motion-data.js).
TECHNIQUES.push({id:'push',target:'body',swayable:false,name:'押し出し',style:'相撲',type:'push',power:0,range:108,cost:8,windup:0.24,active:0.15,recovery:0.42,learnCost:60,manualEquip:true,description:'両手で相手の胴体を押す。ダメージはないが、相手を後退させて間合いを作る。前蹴りや横蹴りなど距離の要る技への布石になる。中段ガードで受けると押し戻しが弱まる。'});
