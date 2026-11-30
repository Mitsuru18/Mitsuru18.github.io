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
export const skinPalette=p=>SKIN_TONES.find(x=>x.id===p.skinId)?.palette||original;
export const browHairColor=p=>HAIR_COLORS.find(x=>x.id===p.hairColorId)?.color||'#24232a';
const pixels=new WeakMap(),bodyCache=new Map(),canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function data(im){if(!pixels.has(im)){let c=canvas(im.width,im.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);pixels.set(im,x.getImageData(0,0,c.width,c.height).data)}return pixels.get(im)}
const hairMemo=new WeakMap();
export function hairMaterial(source,p,h,load){if(p.hairColorId==='original'||h.id==='H50')return Promise.resolve(source);let byColor=hairMemo.get(source);if(!byColor){byColor=new Map();hairMemo.set(source,byColor)}if(!byColor.has(p.hairColorId))byColor.set(p.hairColorId,(async()=>{let im=await load('/custom-assets/materials/'+h.id+'-hair.png'),mask=data(im),c=canvas(source.width,source.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(source,0,0);let d=x.getImageData(0,0,c.width,c.height),a=d.data,colors=HAIR_COLORS.find(v=>v.id===p.hairColorId).tones.map(v=>rgb(v.slice(1)));for(let i=0;i<a.length;i+=4)if(mask[i]&&a[i+3]){let L=.3*a[i]+.59*a[i+1]+.11*a[i+2],q=colors[L<29?0:L<57?1:2];a[i]=q[0];a[i+1]=q[1];a[i+2]=q[2]}x.putImageData(d,0,0);c.materialHairMask=mask;return c})());return byColor.get(p.hairColorId)}
export async function bodyMaterial(source,p,pose,load){if(p.skinId==='original'&&p.outfitId==='tank')return source;let key=[pose.id,p.skinId,p.outfitId].join(':');if(bodyCache.has(key)){let v=bodyCache.get(key);bodyCache.delete(key);bodyCache.set(key,v);return v}let boundaryRevision=p.outfitId==='gi'?'?revision=11':p.outfitId==='tee'?'?revision=13':'';let revision=p.outfitId==='shorts'&&['P01','P07'].includes(pose.id)?'?revision=8':'';let art=p.outfitId==='tank'?source:await load('/custom-assets/outfits/'+p.outfitId+'/'+pose.id+(revision?'-v8.png':'.webp')+(revision||boundaryRevision)),c=canvas(art.width,art.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(art,0,0);if(p.skinId!=='original'){let legacy=p.outfitId==='wrap-vest',custom=!['tank','wrap-vest'].includes(p.outfitId),mask=data(await load((custom?'/custom-assets/outfits/'+p.outfitId+'/'+pose.id+'-skin.png'+(revision||boundaryRevision):'/custom-assets/materials/'+pose.id+'-skin.png')+((custom&&(revision||boundaryRevision))?'&':'?')+'wrist=17')),cloth=legacy?data(await load('/custom-assets/materials/'+pose.id+'-garment.png')):null,d=x.getImageData(0,0,c.width,c.height),a=d.data,pal=skinPalette(p),colors=[null,pal.shadow,pal.mid,pal.base,pal.light];for(let i=0;i<a.length;i+=4){let k=mask[i];if(k&&a[i+3]&&(!cloth||!cloth[i])){let q=colors[k];a[i]=q[0];a[i+1]=q[1];a[i+2]=q[2]}}x.putImageData(d,0,0)}bodyCache.set(key,c);while(bodyCache.size>3)bodyCache.delete(bodyCache.keys().next().value);return c}
