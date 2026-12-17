// Tee-only adaptation of the approved v12 jaw/neck finish. The v12 gi renderer remains byte-for-byte unchanged.
import {finishGiJawNeck,finishGiBodyNeck} from './gi-jaw-neck-finish.js';
export function finishTeeJawNeck(head,source,hairMask,p){if(p.outfitId!=='tee')return null;return finishGiJawNeck(head,source,hairMask,{...p,outfitId:'gi'})}
import {skinPalette} from './portrait-materials.js';
const cache=new WeakMap(),zones={P03:[[586,488],[637,510],[716,510],[714,532],[638,536],[586,512]],P07:[[585,488],[635,508],[722,509],[720,534],[636,538],[585,512]],P29:[[588,488],[637,508],[716,510],[717,533],[637,537],[588,512]],P37:[[587,489],[635,509],[719,510],[719,534],[636,538],[587,512]],P47:[[586,489],[641,513],[654,514],[654,536],[636,538],[586,512]],P38:[[587,489],[636,509],[720,510],[720,533],[636,537],[587,512]],P41:[[587,488],[635,507],[715,509],[716,532],[636,537],[587,511]],P01:[[574,481],[625,505],[670,510],[670,526],[630,526],[574,507]]};
function inside(x,y,p){let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])v=!v;return v}
export function finishTeeBodyNeck(body,packet,origin,p,pose,linear,anchor){
 if(p.outfitId!=='tee')return body;
 let base=finishGiBodyNeck(body,packet,origin,{...p,outfitId:'gi'},pose,linear,anchor);if(cache.has(base))return cache.get(base);
 let c=Object.assign(document.createElement('canvas'),{width:1254,height:1254}),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(packet,...origin);let h=x.getImageData(0,0,1254,1254).data;x.clearRect(0,0,1254,1254);x.drawImage(base,0,0);let q=x.getImageData(0,0,1254,1254),a=q.data,shadow=skinPalette(p).shadow,changed=[...(base.giNeckAudit?.changed||[])],extra=[];
 for(let y=480;y<540;y++)for(let u=570;u<725;u++){let j=y*1254+u,i=j*4;if(!inside(u,y,zones[pose.id])||!a[i+3]||!h[i+3]||!(h[i]>h[i+1]+12&&h[i]>h[i+2]+15)||Math.max(a[i],a[i+1],a[i+2])>115||a[i]>a[i+1]+12||a[i]>a[i+2]+12)continue;if((pose.id==='P47'&&u>=654)||(pose.id==='P01'&&y>=501))continue;a[i]=shadow[0];a[i+1]=shadow[1];a[i+2]=shadow[2];extra.push(j)}
 x.putImageData(q,0,0);c.teeNeckBodyAudit={changed:[...new Set([...changed,...extra])],extra,palette:shadow};cache.set(base,c);return c;
}
