// Private gi-only finish: keep the upper ink contour; turn only its lower neck-facing fill into warm neck shadow.
// Original heads, other outfits, registration, alpha, face interior and hair masks stay immutable.
import {skinPalette} from './portrait-materials.js';
const W=887,referenceEdge=[null,null,315,null,317,318,318,318,null,null,321,322,322,323,322,324,324,324,324,327,327,327,327,328,328,328,328,331,332,333,333,333,333,334,333,333,333,333,333,334,337,338,339,339,339,339,339,341,341,341,341,344,344,344,344,344,345,346,346,346,347,347,347,347,347,349,349,351,351,351,353,353,353,353,353,353,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,355,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],sources=new WeakMap();
function pixels(im){let c=Object.assign(document.createElement('canvas'),{width:im.width,height:im.height}),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);return x.getImageData(0,0,c.width,c.height).data}
const ink=(a,i)=>a[i+3]>0&&a[i]<85&&a[i+1]<80&&a[i+2]<95;
export function finishGiJawNeck(head,source,hairMask,profile){
 if(profile.outfitId!=='gi')return null;
 let cached=sources.get(source);if(!cached){cached={raw:pixels(source),hair:pixels(hairMask)};sources.set(source,cached)}
 let {raw,hair}=cached,x=head.getContext('2d',{willReadFrequently:true}),d=x.getImageData(0,0,W,W),a=d.data,shadow=skinPalette(profile).shadow,changed=[],retained=[];
 for(let u=0;u<referenceEdge.length;u++){
  let expected=referenceEdge[u];if(expected===null)continue;let px=390+u,edge=null;
  // Restrict to the authored anatomical jaw segment, not a face/hair-wide dark-color replacement.
  for(let y=expected-4;y<=expected+4;y++){let i=(y*W+px)*4;if(ink(raw,i)&&ink(raw,i+W*4)&&ink(raw,i+W*8)&&!hair[i]){edge=y;break}}
  if(edge===null)continue;
  for(let y=edge;y<=Math.min(395,expected+42);y++){let i=(y*W+px)*4;if(!ink(raw,i)||hair[i]||a[i+3]===0)continue;
   if(y<edge+2){retained.push(y*W+px);continue}
   a[i]=shadow[0];a[i+1]=shadow[1];a[i+2]=shadow[2];changed.push(y*W+px);
  }
 }
 x.putImageData(d,0,0);return {changed,retained,palette:shadow,canonicalSize:[W,W],retainedInkDepth:2};
}

// A separate obsolete dark strip exists in the gi body itself. Restrict this second repair to its neck region.
const handRuns={"P03":[],"P07":[],"P29":[],"P37":[],"P47":[[471,656,790],[472,656,790],[473,656,790],[474,656,790],[475,656,790],[476,656,790],[477,656,790],[478,656,790],[479,656,790],[480,656,790],[481,656,790],[482,656,790],[483,656,790],[484,656,790],[485,656,790],[486,656,790],[487,656,790],[488,656,790],[489,656,790],[490,656,790],[491,656,790],[492,656,790],[493,656,790],[494,657,790],[495,660,790],[496,681,790],[497,681,790],[498,681,790],[499,681,790],[500,681,790],[501,681,790],[502,668,790],[503,667,790],[504,666,790],[505,666,790],[506,664,790],[507,664,790],[508,664,790],[509,664,790],[510,664,790],[511,664,790],[512,664,790],[513,664,790],[514,664,790],[515,664,790],[516,664,790],[517,664,790],[518,664,790],[519,664,790],[520,664,790],[521,664,790],[522,664,790],[523,664,790],[524,664,790],[525,664,790],[526,664,790],[527,664,790],[528,664,790],[529,664,790],[530,664,790],[531,664,790],[532,664,790],[533,664,790],[534,664,790],[535,664,790],[536,664,790],[537,665,790],[538,666,790],[539,666,790],[540,668,790],[541,669,790],[542,669,790],[543,670,790],[544,671,790],[545,672,790],[546,672,790],[547,673,790],[548,673,790],[549,675,790],[550,676,790],[551,677,790],[552,678,790],[553,679,790],[554,683,790],[555,683,790],[556,683,790],[557,684,790],[558,684,790],[559,686,790]],"P38":[],"P41":[],"P01":[[501,540,646],[502,540,646],[503,540,648],[504,540,648],[505,540,648],[506,540,650],[507,540,651],[508,540,655],[509,540,658],[510,540,658],[511,540,658],[512,540,658],[513,540,658],[514,540,658],[515,540,658],[516,540,658],[517,540,658],[518,540,657],[519,540,657],[520,540,656],[521,540,656],[522,540,666],[523,540,669],[524,540,676],[525,540,680],[526,540,683],[527,540,686],[528,540,690],[529,540,692],[530,540,698],[531,540,699],[532,540,700],[533,540,702],[534,540,703],[535,540,704],[536,540,705],[537,540,706],[538,540,706],[539,540,707],[540,540,708],[541,540,708],[542,540,708],[543,540,708],[544,540,708],[545,540,708],[546,540,708],[547,540,708],[548,540,708],[549,540,708],[550,540,708],[551,540,708],[552,540,708],[553,540,708],[554,540,708],[555,540,709],[556,540,711],[557,540,713],[558,540,714],[559,540,714]]};
const bodyCache=new WeakMap();
export function finishGiBodyNeck(body,packet,origin,profile,pose,linear,anchor){
 if(profile.outfitId!=='gi')return body;
 let key=profile.hairId+':'+profile.hairColorId+':'+pose.id+':'+profile.skinId+':'+origin.join(',')+':'+packet.anchor.join(',');let found=bodyCache.get(body);if(found?.key===key)return found.canvas;
 let out=Object.assign(document.createElement('canvas'),{width:1254,height:1254}),x=out.getContext('2d',{willReadFrequently:true});x.drawImage(body,0,0);let data=x.getImageData(0,0,1254,1254),a=data.data;
 let region=Object.assign(document.createElement('canvas'),{width:W,height:W}),rx=region.getContext('2d',{willReadFrequently:true});rx.fillStyle='#fff';for(let u=0;u<referenceEdge.length;u++){let y=referenceEdge[u];if(y!==null)rx.fillRect(390+u,y-2,1,48)}
 let projected=Object.assign(document.createElement('canvas'),{width:1254,height:1254}),px=projected.getContext('2d',{willReadFrequently:true}),[aa,bb,cc,dd]=linear;px.imageSmoothingEnabled=false;px.setTransform(aa,bb,cc,dd,origin[0]+packet.anchor[0]-aa*anchor[0]-cc*anchor[1],origin[1]+packet.anchor[1]-bb*anchor[0]-dd*anchor[1]);px.drawImage(region,0,0);let mask=pixels(projected);px.setTransform(1,0,0,1,0,0);px.clearRect(0,0,1254,1254);px.drawImage(packet,...origin);let head=pixels(projected),shadow=skinPalette(profile).shadow,changed=[];
 for(let y=440;y<560;y++)for(let u=540;u<790;u++){let j=y*1254+u,i=j*4;if(!mask[i+3]||!a[i+3]||Math.max(a[i],a[i+1],a[i+2])>110||a[i]-a[i+1]>12||a[i]-a[i+2]>12||((a[i+1]-a[i]>14||a[i+2]-a[i]>24)&&!(shadow.every((v,k)=>head[i+k]===v)&&Math.max(a[i],a[i+1],a[i+2])<=90))||(ink(head,i)&&!(head[i]>head[i+1]+12&&head[i]>head[i+2]+15)))continue;if((handRuns[pose.id]||[]).some(([v,l,r])=>v===y&&u>=l-2&&u<r+2))continue;a[i]=shadow[0];a[i+1]=shadow[1];a[i+2]=shadow[2];changed.push(j)}
 x.putImageData(data,0,0);out.giNeckAudit={changed,palette:shadow};bodyCache.set(body,{key,canvas:out});return out;
}
