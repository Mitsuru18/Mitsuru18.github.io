import{abilityStats}from'./attributes.js';
import{opponentAppearance}from'./appearance.js';
import{OPPONENT_NAMES}from'./opponent-names.js';
import{COUNTRY_TACTICS}from'./world-countries.js';
import{availableIn2D,limitLoadout,TECHNIQUES}from'./engine.js';
// Stable country/ordinal identity; never read player level, money or world wins.
export const RIVAL_RULES=Object.freeze({revision:1,targetLevel:300,step:5,tailWindow:12});
export const rivalId=(country,ordinal)=>`${country}-rival-${ordinal}`;
export function parseRival(id){const m=typeof id==='string'&&id.match(/^([a-z]{2})-rival-([1-9]\d*)$/),ordinal=Number(m?.[2]);return m&&Number.isSafeInteger(ordinal)&&ordinal<=1000000000?{country:m[1],ordinal}:null;}
export const opponentLevel=o=>o.level??Math.max(1,Object.values(o.abilityPoints).reduce((a,b)=>a+b,0)-9);
// New optional US lesson must not rebase historical generated rival IDs/stats.
const historicalRivalBase=base=>base.filter(o=>o.id!=='us-stage-12');
// D curve: the 0.8x shape puts the course maximum at median+3, so anchoring
// rivals on the maximum would start them 1 level lower than the D design
// (rival 1 = median+9, as today when max = median+4) and push every patrol
// lesson one rival later. Anchor on median+4 instead: rival 1 = median+9
// (jp 12, th 19, in 89, nz 229) and lesson ordinals are preserved.
export const rivalAnchor=base=>{const levels=historicalRivalBase(base).map(opponentLevel).sort((a,b)=>a-b);return levels[Math.floor(levels.length/2)]+4;};
export const rivalsThrough300=base=>Math.ceil((300-rivalAnchor(base))/5);
export function rivalLevel(base,ordinal){const end=rivalsThrough300(base);return ordinal>=end?300+(ordinal-end)*5:rivalAnchor(base)+ordinal*5;}
// Approved content can be appended here without changing IDs or any old lesson.
// Empty until individual techniques and motions have been selected and accepted.
// World35 placement: one designated technique per listed country's 巡回稽古，
// granted from the rival whose level first reaches minLevel. No retroactive grant or automatic equip.
// Pacing redesign (rig32): sidekick/jump/knee/hook/lowguard moved to course
// teachers (see PACING_REWARDS in progression.js), midguard moved from the
// China rival lesson to the Japan rival lesson, and the sway/crouchpunch/
// crouchlowkick anchors were lowered per the revised final plan.
export const ADVANCED_LESSONS=Object.freeze([Object.freeze({country:'jp',minLevel:12,skill:'midguard'}),Object.freeze({country:'th',minLevel:19,skill:'lowguard'}),Object.freeze({country:'mm',minLevel:84,skill:'crouchpunch'}),Object.freeze({country:'ng',minLevel:102,skill:'crouchlowkick'}),Object.freeze({country:'ph',minLevel:90,skill:'push'})]);
// Existing canonical techniques retain their historical 2D eligibility. New IDs
// need separate, reviewed motion acceptance, even if availableIn2D defaults true.
export const BASE_LESSON_TECHNIQUE_IDS=Object.freeze(["jab","frontkick","cross","hook","roundkick","sidekick","lowkick","knee","highkick","spinkick","jumpkick","crouchpunch","crouchlowkick","crouch","jump","guard","sway","pushkick","dutchlow","elbow","bolopunch","spear","axekick","midguard","lowguard"]);
export const APPROVED_ADVANCED_2D=Object.freeze(['bodyuppercut','horizontalelbow','backfist','push']);
export function lessonTechniqueAvailable(id,{techniques=TECHNIQUES,approvedAdvanced2D=APPROVED_ADVANCED_2D}={}){return techniques.some(t=>t.id===id)&&availableIn2D(id)&&(BASE_LESSON_TECHNIQUE_IDS.includes(id)||approvedAdvanced2D.includes(id));}
export const TECHNIQUE_LEVEL_BANDS=Object.freeze([{from:1,to:50},{from:51,to:100},{from:101,to:200},{from:201,to:300}].map(Object.freeze));
export function rivalLessons(country,level,lessons=ADVANCED_LESSONS){return lessons.filter(x=>x.country===country&&Number.isSafeInteger(x.minLevel)&&x.minLevel>=1&&x.minLevel<=level&&lessonTechniqueAvailable(x.skill)).map(x=>x.skill);}
// Rival names recombine the country's course-name parts (same naming
// style per country), deterministically by ordinal. The pair index keeps
// first/last from different course entries, so no rival duplicates a
// course opponent's name and rivals within a country are all distinct
// (144 combinations, at most ~60 rivals per country).
export function rivalName(countryId,ordinal){
 const names=OPPONENT_NAMES[countryId]||[];
 if(names.length<2)return null;
 const parts=names.map(n=>{const i=n.search(/[・ ]/);return i<0?[n,'']:[n.slice(0,i),n.slice(i+1),n[i]];});
 const n=ordinal-1,first=n%parts.length,last=(Math.floor(n/parts.length)+first+1)%parts.length;
 const sep=parts[first][2]||'・';
 return parts[first][0]+sep+parts[last][1];
}
export function createCountryRival(country,ordinal,base){
 base=historicalRivalBase(base);
 if(!parseRival(rivalId(country.id,ordinal)))return null;
 const level=rivalLevel(base,ordinal),total=level+9,type=(ordinal+base.length)%3,major=Math.ceil(total*.45),second=Math.ceil((total-major)/2),third=total-major-second;
 const values=[major,second,third],abilityPoints=Object.fromEntries(['power','speed','stamina'].map((k,i)=>[k,values[(i+type)%3]])),stats=abilityStats(abilityPoints),p=COUNTRY_TACTICS[country.id],id=rivalId(country.id,ordinal),rewardMoves=rivalLessons(country.id,level),strategy=['balanced','pressure','counter','outside'][ordinal%4];
 const rival={id,level,ordinal,index:base.length+ordinal-1,tier:base.length+ordinal-1,name:rivalName(country.id,ordinal),place:`${country.city}・巡回稽古 第${ordinal}戦`,appearance:opponentAppearance(id),abilityType:['強打型','速攻型','持久型'][type],abilityPoints,hp:stats.maxHp,maxHp:stats.maxHp,power:stats.power,defense:1,speed:stats.speed,maxStamina:stats.maxStamina,initialStamina:stats.maxStamina,strategy,curriculum:true,combatTheme:p.theme,tacticalLabel:p.label,tacticalHint:p.hint,techniques:limitLoadout([...rewardMoves,...p.kit].filter(availableIn2D)),role:'country-rival',venueKind:'street',practice:true,rank:0,rankName:'巡回稽古',rewardMove:rewardMoves[0]??null,rewardMoves,reward:20+Math.floor(level/10)};
 // rig32 teacher tuning (this one rival only): the midguard lesson fight at
 // Lv.12 measured far harder than the redesign's other teacher fights, so
 // jp-rival-1 alone trades 2 speed points (no compensation) and fights
 // balanced instead of pressure. Ordinals 2+ are generated unchanged.
 if(rival.id==='jp-rival-1'){const tp={power:5,speed:8,stamina:6},ts=abilityStats(tp);rival.abilityPoints=tp;rival.hp=ts.maxHp;rival.maxHp=ts.maxHp;rival.power=ts.power;rival.speed=ts.speed;rival.maxStamina=ts.maxStamina;rival.initialStamina=ts.maxStamina;rival.strategy='balanced';}
 return rival;
}
export function countryRivals(s,country,base){
 const won=s.wins.map(parseRival).filter(x=>x?.country===country.id),last=won.reduce((n,x)=>Math.max(n,x.ordinal),0);
 // Prebuild through 300; retain a bounded tail and the next rival beyond it.
 // All earned IDs stay in the save; old future rivals remain reproducible by ID.
 const end=rivalsThrough300(base),next=Math.min(1000000000,last+1),tailStart=Math.max(end+1,next-RIVAL_RULES.tailWindow+1);
 const ordinals=[...Array.from({length:end},(_,i)=>i+1),...Array.from({length:Math.max(0,next-tailStart+1)},(_,i)=>tailStart+i)];
 return ordinals.map(n=>createCountryRival(country,n,base));
}
