// Private, out-of-battle materials. Original artwork and registration are immutable.
export const HAIR_COLORS=[
 {id:'original',label:'標準黒',color:'#24232a',tones:['#171923','#24232a','#654650']},
 {id:'brown',label:'茶',color:'#65432f',tones:['#30231e','#65432f','#a97a4c']},
 {id:'chestnut',label:'赤茶',color:'#884e39',tones:['#3d2424','#884e39','#c78657']},
 {id:'blond',label:'金',color:'#c69a52',tones:['#645037','#c69a52','#f1d895']},
 {id:'silver',label:'銀',color:'#b9bdc4',tones:['#5e626f','#b9bdc4','#ece7df']},
 {id:'blueblack',label:'青黒',color:'#293f53',tones:['#17242f','#293f53','#5e8094']}
];
const rgb=h=>h.match(/../g).map(v=>parseInt(v,16)),mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const original={shadow:[181,94,63],mid:[213,143,96],base:[252,180,123],light:[252,202,150]};
// The five additional base/light/shadow colors reuse WFJ's existing cosmetic palettes.
export const SKIN_TONES=[{id:'original',label:'標準',color:'#fcb47b',palette:original},
 ...[['light','ライト','edc5a7','ffdfc0','bc9177'],['gold','ゴールド','d9ad78','f3ca96','a57a50'],['copper','カッパー','bb805b','dca17a','89563c'],['brown','ブラウン','925c43','b98060','643d30'],['deep','ディープ','613e33','8e6250','402b26']].map(([id,label,b,l,s])=>({id,label,color:'#'+b,palette:{shadow:rgb(s),mid:mix(rgb(s),rgb(b),.5),base:rgb(b),light:rgb(l)}}))];
export const OUTFITS=[{id:'shorts',label:'上半身裸（格闘ショーツ）'},{id:'tank',label:'黒タンクトップ'},{id:'tee',label:'Tシャツ（短袖）'},{id:'gi',label:'道着（長袖）'}];
// Outfit colours reuse the legacy battle tone ids (appearance.js TONE_OPTIONS)
// for navy/ivory/forest, so one profile choice drives both the portrait below
// and the battle palette. 'teal' is the standard colour: it is the artwork's
// own baked colour, so the portrait is left untouched and the battle tone is
// left to the legacy appearance (no legacy tone matches the teal exactly).
// tones = [shade, cloth, bright] ramp; cloth/bright are the legacy tone values.
// fixed10 excluded the tank top from the portrait recolour: its near-black
// artwork sits in a ~5-unit luminance band, so the ramp amplified the art's
// dithering into visible static, and its mauve sheen fell outside the cloth
// heuristic, surviving as purple smears. fixed17 recolours the tank again,
// but on its garment mask (which covers the sheen too) and through a
// mask-restricted smoothed luminance field with tank-specific ramp anchors,
// so the dithering is averaged out before the ramp instead of amplified.
export const OUTFIT_COLORS=[
 {id:'teal',label:'標準（青緑）',color:'#154147',tones:null},
 {id:'navy',label:'紺',color:'#263b59',tones:['#152031','#263b59','#47698b']},
 {id:'ivory',label:'生成り',color:'#bdb6a0',tones:['#686458','#bdb6a0','#e8e1c7']},
 {id:'forest',label:'深緑',color:'#315347',tones:['#1b2e27','#315347','#60816a']}
];
export const outfitColorOf=p=>OUTFIT_COLORS.find(x=>x.id===p.outfitColorId)||OUTFIT_COLORS[0];
// Source-luminance anchors [dark, mid, bright] per outfit, measured from the
// artwork's garment pixels (the palettes are consistent across poses).
const CLOTH_ANCHORS={gi:[31,54,80],tee:[29,48,58],shorts:[32,40,68],tank:[30,35,62],'wrap-vest':[30,40,65]};
function clothRamp(tones,anchors,L){let[d,m,b]=anchors,[sd,md,bd]=tones;if(L<=d)return sd;if(L>=b)return bd;let t=q=>Math.round(q);if(L<m){let u=(L-d)/(m-d);return sd.map((v,i)=>t(v+(md[i]-v)*u))}let u=(L-m)/(b-m);return md.map((v,i)=>t(v+(bd[i]-v)*u))}
export const skinPalette=p=>SKIN_TONES.find(x=>x.id===p.skinId)?.palette||original;
export const browHairColor=p=>HAIR_COLORS.find(x=>x.id===p.hairColorId)?.color||'#24232a';
const pixels=new WeakMap(),bodyCache=new Map(),canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function data(im){if(!pixels.has(im)){let c=canvas(im.width,im.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);pixels.set(im,x.getImageData(0,0,c.width,c.height).data)}return pixels.get(im)}
// Corrected, immutable masks: exclude the jaw contour and include lower hair locks.
const MASK_FIX20=new Set(['H24','H28','H29','H30','H49']);
export const hairMaskPath=id=>MASK_FIX20.has(id)?'/wfj-check-v19/assets/'+id+'-hair-fixed20.png':'/wfj-check-v19/custom-assets/materials/'+id+'-hair.png';
const hairMemo=new WeakMap();
export function hairMaterial(source,p,h,load){if(p.hairColorId==='original'||h.id==='H50')return Promise.resolve(source);let byColor=hairMemo.get(source);if(!byColor){byColor=new Map();hairMemo.set(source,byColor)}if(!byColor.has(p.hairColorId))byColor.set(p.hairColorId,(async()=>{let im=await load(hairMaskPath(h.id)),mask=data(im),c=canvas(source.width,source.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(source,0,0);let d=x.getImageData(0,0,c.width,c.height),a=d.data,colors=HAIR_COLORS.find(v=>v.id===p.hairColorId).tones.map(v=>rgb(v.slice(1)));for(let i=0;i<a.length;i+=4)if(mask[i]&&a[i+3]){let L=.3*a[i]+.59*a[i+1]+.11*a[i+2],q=colors[L<29?0:L<57?1:2];a[i]=q[0];a[i+1]=q[1];a[i+2]=q[2]}x.putImageData(d,0,0);c.materialHairMask=mask;return c})());return byColor.get(p.hairColorId)}

// fixed17: the tank top is recoloured on its garment mask (which
// covers the whole garment including the mauve sheen) using a mask-restricted
// smoothed luminance field, so the art's dithering is averaged out before the
// ramp instead of being amplified by it, plus tank-specific ramp anchors.
const TANK_ANCHORS=[24,33,72];
function tankField(a,gar,mask,w,h){let n=w*h,L=new Float32Array(n),m=new Uint8Array(n);for(let i=0,j=0;i<a.length;i+=4,j++){if(a[i+3]&&gar[i]===255&&!mask[i]){m[j]=1;L[j]=.3*a[i]+.59*a[i+1]+.11*a[i+2]}}for(let pass=0;pass<3;pass++){let tmp=new Float32Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let j=y*w+x;if(!m[j])continue;let s=0,c=0;for(let k=-2;k<=2;k++){let xx=x+k;if(xx<0||xx>=w)continue;let q=y*w+xx;if(m[q]){s+=L[q];c++}}tmp[j]=c?s/c:0}let out=new Float32Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let j=y*w+x;if(!m[j])continue;let s=0,c=0;for(let k=-2;k<=2;k++){let yy=y+k;if(yy<0||yy>=h)continue;let q=yy*w+x;if(m[q]){s+=tmp[q];c++}}out[j]=c?s/c:0}L=out}return{L,m}}
export async function bodyMaterial(source,p,pose,load){let oc=outfitColorOf(p),colored=!!oc.tones;if(p.skinId==='original'&&p.outfitId==='tank'&&!colored)return source;let key=[pose.id,p.skinId,p.outfitId,colored?oc.id:'-'].join(':');if(bodyCache.has(key)){let v=bodyCache.get(key);bodyCache.delete(key);bodyCache.set(key,v);return v}let boundaryRevision=p.outfitId==='gi'?'?revision=11':p.outfitId==='tee'?'?revision=13':'';let revision=p.outfitId==='shorts'&&['P01','P07'].includes(pose.id)?'?revision=8':'';let art=p.outfitId==='tank'?source:await load('/wfj-check-v19/custom-assets/outfits/'+p.outfitId+'/'+pose.id+(revision?'-v8.png':'.webp')+(revision||boundaryRevision)),c=canvas(art.width,art.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(art,0,0);if(p.skinId!=='original'||colored){let legacy=p.outfitId==='wrap-vest',custom=!['tank','wrap-vest'].includes(p.outfitId),mask=data(await load((custom?'/wfj-check-v19/custom-assets/outfits/'+p.outfitId+'/'+pose.id+'-skin.png'+(revision||boundaryRevision):'/wfj-check-v19/custom-assets/materials/'+pose.id+'-skin.png')+((custom&&(revision||boundaryRevision))?'&':'?')+'wrist=17')),cloth=legacy?data(await load('/wfj-check-v19/custom-assets/materials/'+pose.id+'-garment.png')):null,d=x.getImageData(0,0,c.width,c.height),a=d.data;if(p.skinId!=='original'){let pal=skinPalette(p),colors=[null,pal.shadow,pal.mid,pal.base,pal.light];for(let i=0;i<a.length;i+=4){let k=mask[i];if(k&&a[i+3]&&(!cloth||!cloth[i])){let q=colors[k];a[i]=q[0];a[i+1]=q[1];a[i+2]=q[2]}}}if(colored){let tones=oc.tones.map(v=>rgb(v.slice(1))),anchors=CLOTH_ANCHORS[p.outfitId]||CLOTH_ANCHORS.gi;if(p.outfitId==='tank'){let gar=data(await load('/wfj-check-v19/custom-assets/materials/'+pose.id+'-garment.png')),tf=tankField(a,gar,mask,c.width,c.height);for(let j=0;j<tf.m.length;j++){if(!tf.m[j])continue;let q=clothRamp(tones,TANK_ANCHORS,tf.L[j]),i=j*4;a[i]=q[0];a[i+1]=q[1];a[i+2]=q[2]}}else for(let i=0;i<a.length;i+=4){if(!a[i+3]||mask[i])continue;let r=a[i],g=a[i+1],b=a[i+2],isCloth=legacy?!!cloth[i]:(p.outfitId==='gi'||p.outfitId==='tee')?b>r+8&&g>=r:Math.max(r,g,b)<=115&&b>=r-16;if(!isCloth)continue;let q=clothRamp(tones,anchors,.3*r+.59*g+.11*b);a[i]=q[0];a[i+1]=q[1];a[i+2]=q[2]}}x.putImageData(d,0,0)}bodyCache.set(key,c);while(bodyCache.size>3)bodyCache.delete(bodyCache.keys().next().value);return c}
