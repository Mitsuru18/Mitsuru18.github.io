import {readGuardedMain} from './main-save-guard.js';
import {SAVE_PROFILE} from './save-profile.js';
import {HOME_COUNTRIES} from './home-runtime-data.js';
// Zoom guard (rig43, user report 2026-12-06: accidental zooms during play).
// Closes the zoom routes that can be closed without touching taps or
// in-app scrolling: the viewport is pinned at boot (effective on
// Android/PC; iOS Safari ignores user-scalable=no, so pinch zoom there
// cannot be fully blocked), touch-action:manipulation removes double-tap
// zoom while keeping pan/scroll, overscroll-behavior stops
// pull-to-refresh and scroll chaining, and gesturestart is suppressed.
(()=>{try{const vp=document.querySelector('meta[name="viewport"]');if(vp)vp.content='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no';const st=document.createElement('style');st.textContent='html,body{touch-action:manipulation;overscroll-behavior:none}';(document.head||document.documentElement).appendChild(st);document.addEventListener('gesturestart',e=>e.preventDefault());}catch{}})();
const homeArt=globalThis.__wfjPinnedAssets?.urls?.['/wfj-check-v19/assets/street-fight-dusk.webp']??'/wfj-check-v19/assets/street-fight-dusk.webp';const app=document.querySelector('#app');let navigating=false,blocked=false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const query=SAVE_PROFILE.qa?'wfj-qa=v18&scenario='+encodeURIComponent(SAVE_PROFILE.scenario)+'&':'';
const game=intent=>'/wfj-check-v19/game.html?'+query+'entry='+encodeURIComponent(intent);
const link=(intent,title,detail,primary=false)=>`<a class="button ${primary?'primary':'secondary'}" style="display:block;min-height:44px;text-decoration:none;padding:14px;margin:8px 0" href="${game(intent)}"><strong>${esc(title)}</strong>${detail?'<br><small>'+esc(detail)+'</small>':''}</a>`;
function render(){let raw=null,state=null;blocked=false;try{raw=readGuardedMain(localStorage,SAVE_PROFILE.key);if(raw!==null){state=JSON.parse(raw);if(!state||typeof state!=='object'||Array.isArray(state))throw Error('Invalid profile');}}catch{blocked=true;}
const country=HOME_COUNTRIES[state?.country],money=Number.isFinite(state?.money)?state.money:null,level=Number.isInteger(state?.abilities?.level)?state.abilities.level:null;
app.innerHTML=`<section class="game-screen ${state?'':'title-screen'}" data-screen="fast-home"><div class="screen-heading"><p class="eyebrow">WORLD FIGHTER JOURNEY</p><h1>${state?'旅の拠点':'拳の旅路'}</h1></div><div class="screen-content"><div class="title-art"><img src="${homeArt}" alt="夕暮れの街"></div>${blocked?'<p role="alert">記録を確認できないため、変更せず停止しています。記録を消さず、対応する画面で確認してください。</p>':state?`<div class="home-location"><span>${esc(country?.name??'旅のつづき')}${country?' · '+esc(country.city):''}</span>${money!==null?'<strong>'+esc(money.toLocaleString())+' <small>G</small></strong>':''}</div><h2>${esc(state.name??'旅する拳士')}</h2><p>${level!==null?'Lv. '+level+' · ':''}${Number.isInteger(state.fights)?state.fights+'試合':''}</p>${state.pendingResult?'<p class="small">途中の試合・結果を確認できます。</p>':''}`:'<p class="title-tag">街を越え、技をつなぐ。</p><div class="logo"><div class="letters">WF<em>J</em></div><h2>拳の旅路</h2></div><p class="title-sentence">知らない街で、<br>次の一人と向き合う。</p>'}</div><nav class="screen-actions" aria-label="ホームから移動">${blocked?'':state?link('hub',state.pendingResult?'試合のつづきへ':'戦いに行く','街・道場で相手を選ぶ',true)+link('local-training','修行に行く','修行メニューを選ぶ')+link('records','記録を見る','旅の戦績を確認')+link('world','世界地図','旅先を選ぶ')+link('menu','メニュー','外見・設定など'):link('new','はじめから','日本から旅を始める',true)}<a class="button secondary" href="${game('tournament')}" style="display:block;min-height:44px;padding:14px;margin:8px 0;text-decoration:none">大会</a><a class="button secondary" href="/motion-catalogue" style="display:block;min-height:44px;padding:14px;margin:8px 0;text-decoration:none">モーション一覧</a></nav></section>`;
performance.mark?.('wfj-home-ready');document.documentElement.dataset.homeReady='true';document.documentElement.dataset.homeSaveAccess='read-only';}
render();
app.addEventListener('click',event=>{const a=event.target.closest('a[href]');if(!a||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;if(navigating){event.preventDefault();return;}navigating=true;document.documentElement.dataset.homeNavigating='true';});
window.addEventListener('pageshow',()=>{navigating=false;render()});
window.addEventListener('storage',e=>{if(e.key===SAVE_PROFILE.key||e.key===SAVE_PROFILE.key+':growth-save-guard-r1')render()});
