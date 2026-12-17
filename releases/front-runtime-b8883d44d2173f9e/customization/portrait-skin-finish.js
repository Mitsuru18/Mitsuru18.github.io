import{skinPalette}from'./portrait-materials.js';
// One final skin-only pass on the assembled offscreen head, before the unchanged body is drawn.
// A single skin selection: common colors for every approved pose. Plane shapes stay unchanged.
const SKIN_PALETTE={shadow:[181,94,63],mid:[213,143,96],base:[252,180,123],light:[252,202,150]};
const PALETTES=Object.fromEntries(['P03','P07','P29','P37','P47','P38','P41','P01'].map(id=>[id,SKIN_PALETTE]));
const pixelCache=new WeakMap(),lum=c=>.3*c[0]+.59*c[1]+.11*c[2],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function pixels(im){if(pixelCache.has(im))return pixelCache.get(im);let c=document.createElement('canvas');c.width=im.width;c.height=im.height;let x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);let d=x.getImageData(0,0,c.width,c.height);pixelCache.set(im,d);return d}
const flat=(r,g,b)=>r>=235&&g>=148&&g<=205&&b>=86&&b<=155;
function inside(x,y,pts){let yes=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){let a=pts[i],b=pts[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes}return yes}
const far=[[520,208],[532,208],[532,232],[540,232],[540,248],[556,248],[556,272],[540,284],[532,308],[520,308],[516,284],[516,256]],cheek=[[408,262],[420,274],[440,282],[460,292],[484,300],[520,300],[524,316],[508,332],[464,332],[436,320],[416,296]],temple=[[392,204],[420,204],[424,224],[416,244],[424,268],[412,276],[396,256]],light=[[432,254],[448,252],[480,260],[484,280],[464,284],[444,276]],jaw=[[432,312],[460,324],[508,324],[524,312],[524,332],[500,340],[460,336],[436,324]];
export function finishPortraitSkin(canvas,p,poseId,registry,images,crown,{audit=false,materialHairMask=null,frontNose=null,beardSpec=null}={}){let x=canvas.getContext('2d',{willReadFrequently:true}),d=x.getImageData(0,0,887,390),a=d.data,before=audit?a.slice():null,protectedMask=new Uint8Array(887*390),pal=skinPalette(p),selected=p.skinId&&p.skinId!=='original';
 const protect=(spec,onlyDetails=false)=>{if(!spec)return;let im=images[spec.file],data=pixels(im),v=data.data;for(let y=0;y<data.height;y++)for(let u=0;u<data.width;u++){let i=(y*data.width+u)*4,j=(y+spec.y)*887+u+spec.x;if(y+spec.y>=390||!v[i+3])continue;let gx=u+spec.x,gy=y+spec.y;/* Teal key pixels are removed by face(), so they must not protect the underlying nose skin. */if(selected&&onlyDetails&&gx>=528&&gx<581&&gy>=282&&gy<302&&v[i]<65&&v[i+1]>v[i]+6&&v[i+2]>v[i]+12)continue;if(!onlyDetails||(!flat(v[i],v[i+1],v[i+2])&&!(selected&&spec===registry.noses.find(v=>v.id===p.noseId).patches.tank16&&v[i]>90&&v[i]-v[i+1]>25&&v[i+1]-v[i+2]>10)))protectedMask[j]=1}};
 let eye=registry.eyes.find(v=>v.id===p.eyeId),brow=registry.brows.find(v=>v.id===p.browId),nose=registry.noses.find(v=>v.id===p.noseId),mouth=registry.mouths.find(v=>v.id===p.mouthId);protect(eye.layer);if(eye.hasIris)protect(eye.iris);protect(brow.layer);protect(nose.patches.tank16,true);protect(mouth.patches?.tank16,true);protect(beardSpec,true);
 for(let y=291;y<335;y++)for(let u=466;u<541;u++){let j=y*887+u,i=j*4;if(!flat(a[i],a[i+1],a[i+2])&&!(selected&&a[i]>105&&a[i]-a[i+1]>25&&a[i+1]-a[i+2]>10))protectedMask[j]=1}
 let crownData=crown.getContext('2d',{willReadFrequently:true}).getImageData(0,0,887,390).data,hasFringe=false;for(let y=150;y<190;y+=4)for(let u=400;u<535;u+=4)if(crownData[(y*887+u)*4+3]>100)hasFringe=true;
 const foregroundNose=(u,y)=>frontNose&&u>=frontNose.x&&u<frontNose.x+frontNose.w&&y>=frontNose.y&&y<frontNose.y+frontNose.h&&frontNose.data[((y-frontNose.y)*frontNose.w+u-frontNose.x)*4+3]>64;
 // Reconstructed hair is not in the original hairstyle mask. Preserve
 // that material unless the selected nose is visibly covering it.
 const isNoseBackingHair=(u,y)=>{
  if(!frontNose?.syntheticHair)return false;
  const x=u-frontNose.x,v=y-frontNose.y;
  if(x<0||x>=frontNose.w||v<0||v>=frontNose.h)return false;
  return frontNose.syntheticHair[v*frontNose.w+x]&&!foregroundNose(u,y);
 };
 let count=0,lit=0,shadow=0,protectedCount=0,mask=new Uint8Array(887*390);const baseLum=lum([252,176,115]);
 for(let y=0;y<390;y++)for(let u=0;u<887;u++){let j=y*887+u,i=j*4,r=a[i],g=a[i+1],b=a[i+2];if(isNoseBackingHair(u,y))continue;if(protectedMask[j]&&!(selected&&foregroundNose(u,y)&&r>=170&&r-g>25&&g-b>10)){protectedCount++;continue}let noseSkinEdge=selected&&((u>=528&&u<581&&y>=282&&y<302)||foregroundNose(u,y)),eyeSkinEdge=selected&&p.eyeId==='eye_line'&&u>=534&&u<539&&y>=224&&y<246,localSkinEdge=noseSkinEdge||eyeSkinEdge;if(((crownData[i+3]||materialHairMask?.[i])&&!foregroundNose(u,y))||a[i+3]<(localSkinEdge?1:250)||r<(selected?90:135)||g<(selected?40:65)||b<(selected?15:28)||r-g<(eyeSkinEdge?8:selected?25:40)||g-b<(eyeSkinEdge?5:selected?10:18)||(g>r*.86&&!localSkinEdge))continue;
 let L=lum([r,g,b]),c;if(L>=baseLum)c=mix(pal.base,pal.light,clamp((L-baseLum)/38));else if(L>=142)c=mix(pal.mid,pal.base,clamp((L-142)/(baseLum-142)));else c=mix(pal.shadow,pal.mid,clamp((L-92)/50));
 let sx=Math.floor(u/4)*4+2,sy=Math.floor(y/4)*4+2,amount=0;if(inside(sx,sy,far))amount=Math.max(amount,.22);if(inside(sx,sy,cheek))amount=Math.max(amount,.12);if(inside(sx,sy,temple))amount=Math.max(amount,.12);if(inside(sx,sy,jaw))amount=Math.max(amount,.22);if(hasFringe&&sy>=196&&sy<208&&sx>=416&&sx<532)amount=Math.max(amount,.10);
 if(amount){c=mix(c,pal.mid,amount);shadow++}else if(inside(sx,sy,light)){c=mix(c,pal.light,.09);lit++}
 if(selected)c=Object.values(pal).reduce((best,q)=>q.reduce((n,v,k)=>n+(v-c[k])**2,0)<best.reduce((n,v,k)=>n+(v-c[k])**2,0)?q:best);
 for(let k=0;k<3;k++)a[i+k]=Math.round(clamp(c[k],0,255));mask[j]=1;count++;
 }let checks=null;if(audit){checks={changed:0,outsideSkin:0,protectedChanged:0,alphaChanged:0};for(let j=0;j<mask.length;j++){let i=j*4,changed=a[i]!==before[i]||a[i+1]!==before[i+1]||a[i+2]!==before[i+2];if(changed){checks.changed++;if(!mask[j])checks.outsideSkin++;if(protectedMask[j])checks.protectedChanged++}if(a[i+3]!==before[i+3])checks.alphaChanged++}}x.putImageData(d,0,0);return{audit:checks,passes:1,skinPixels:count,shadowPixels:shadow,lightPixels:lit,protectedPixels:protectedCount,palette:pal,...(audit?{mask,protectedMask}:{})};}
export {PALETTES,SKIN_PALETTE};
