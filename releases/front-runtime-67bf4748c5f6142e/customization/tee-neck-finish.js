// Tee-only adaptation of the approved v12 jaw/neck finish. The v12 gi renderer remains byte-for-byte unchanged.
import {finishGiJawNeck,finishGiBodyNeck} from './gi-jaw-neck-finish.js';
export function finishTeeJawNeck(head,source,hairMask,p){if(p.outfitId!=='tee')return null;return finishGiJawNeck(head,source,hairMask,{...p,outfitId:'gi'})}
import {skinPalette,outfitColorOf} from './portrait-materials.js';
const cache=new WeakMap(),zones={P03:[[586,488],[637,510],[716,510],[714,532],[638,536],[586,512]],P07:[[585,488],[635,508],[722,509],[720,534],[636,538],[585,512]],P29:[[588,488],[637,508],[716,510],[717,533],[637,537],[588,512]],P37:[[587,489],[635,509],[719,510],[719,534],[636,538],[587,512]],P47:[[586,489],[641,513],[654,514],[654,536],[636,538],[586,512]],P38:[[587,489],[636,509],[720,510],[720,533],[636,537],[587,512]],P41:[[587,488],[635,507],[715,509],[716,532],[636,537],[587,511]],P01:[[574,481],[625,505],[670,510],[670,526],[630,526],[574,507]]};
function inside(x,y,p){let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])v=!v;return v}
export function finishTeeBodyNeck(body,packet,origin,p,pose,linear,anchor){
 if(p.outfitId!=='tee')return body;
 let base=finishGiBodyNeck(body,packet,origin,{...p,outfitId:'gi'},pose,linear,anchor);if(cache.has(base))return cache.get(base);
 let c=Object.assign(document.createElement('canvas'),{width:1254,height:1254}),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(packet,...origin);let h=x.getImageData(0,0,1254,1254).data;x.clearRect(0,0,1254,1254);x.drawImage(base,0,0);let q=x.getImageData(0,0,1254,1254),a=q.data,shadow=skinPalette(p).shadow,changed=[...(base.giNeckAudit?.changed||[])],extra=[];
 // The obsolete neck strip in the body art is recoloured to the outfit's
 // shade tone. Ivory's shade (#686458) is warm (r-b=16), so the warm-colour
 // guard below (meant to protect skin) used to skip it and the grey line
 // survived only in ivory. Pixels matching the shade tone itself are cloth,
 // never skin, so they bypass that guard. The strip also runs behind the
 // ear (left of the jaw zone, over the head packet); cover that segment too.
 let shadeTone=outfitColorOf(p).tones?.[0],shade=shadeTone?shadeTone.slice(1).match(/../g).map(v=>parseInt(v,16)):null;
 let isShade=i=>shade&&Math.abs(a[i]-shade[0])<=10&&Math.abs(a[i+1]-shade[1])<=10&&Math.abs(a[i+2]-shade[2])<=10;
 let zone=zones[pose.id],zoneLeft=Math.min(...zone.map(v=>v[0])),zoneTop=Math.min(...zone.map(v=>v[1]));
 // Below the retained black jaw line the head packet carries a mid-tone
 // strip that shows through where the body is transparent, between the jaw
 // shadow and the neck shadow (user report 2026-12-19: paint that strip the
 // same colour as the neck below it, keep the black line). Detect it per
 // column: head mid-tone immediately under head shadow, with body neck skin
 // just below. Painted on the body layer, which composites over the packet.
 let mid=skinPalette(p).mid,near=(arr,i,c,t)=>arr[i+3]&&Math.abs(arr[i]-c[0])<=t&&Math.abs(arr[i+1]-c[1])<=t&&Math.abs(arr[i+2]-c[2])<=t,band=new Set();
 // The strip colour sits up to ~24 off the palette mid in one channel, a
 // dark ink row or two can intervene between the jaw shadow and the strip,
 // and the first opaque body pixel below is often the still-unpainted grey
 // cloth-shade strip (not warm skin), so all three checks stay loose: any
 // mid-tone head pixel shortly under the jaw shadow, body transparent, with
 // neck/cloth-residue body pixels below, belongs to the band.
 for(let u=500;u<730;u++){let lastShadow=-99,lastBand=-99;for(let y=440;y<545;y++){let j=y*1254+u,i=j*4;if(near(h,i,shadow,6)){lastShadow=y;continue}if(a[i+3]||!near(h,i,mid,34)||(y-lastShadow>8&&y-lastBand>2))continue;for(let yy=y+1;yy<=y+18&&yy<560;yy++){let k=(yy*1254+u)*4;if(!a[k+3])continue;if(a[k]<200||a[k]>a[k+1]+15){band.add(j);lastBand=y}break}}}
 for(let y=380;y<545;y++)for(let u=460;u<730;u++){let j=y*1254+u,i=j*4;if(band.has(j)){a[i]=shadow[0];a[i+1]=shadow[1];a[i+2]=shadow[2];a[i+3]=255;extra.push(j);continue}if(!a[i+3])continue;let residue=inside(u,y,zone)&&((Math.max(a[i],a[i+1],a[i+2])<=95&&a[i+2]>=a[i]-5)||isShade(i)||(a[i]>100&&Math.max(a[i],a[i+1],a[i+2])-Math.min(a[i],a[i+1],a[i+2])<=25));let jaw=residue||h[i+3]&&inside(u,y,zone)&&h[i]>h[i+1]+12&&h[i]>h[i+2]+15&&(isShade(i)||(Math.max(a[i],a[i+1],a[i+2])<=115&&a[i]<=a[i+1]+12&&a[i]<=a[i+2]+12));let ear=isShade(i)&&u>=zoneLeft-115&&u<615&&y>=zoneTop-85&&y<530&&(h[i+3]||y<zoneTop+15);if(!jaw&&!ear)continue;if(jaw&&!ear&&((pose.id==='P47'&&u>=654)||(pose.id==='P01'&&y>=501)))continue;a[i]=shadow[0];a[i+1]=shadow[1];a[i+2]=shadow[2];extra.push(j)}
 x.putImageData(q,0,0);c.teeNeckBodyAudit={changed:[...new Set([...changed,...extra])],extra,palette:shadow};cache.set(base,c);return c;
}
