// CHECK BUILD (v19 mouth/beard verification): the save key is always isolated from production.
// The production key 'world-fighter-journey-v1' is never read or written by this build.
export const PUBLIC_SAVE_KEY='world-fighter-journey-v1';
export function saveProfileFor(location){return{qa:false,scenario:'v19check',key:PUBLIC_SAVE_KEY+':isolated-v19check'};}
export const SAVE_PROFILE=saveProfileFor(globalThis.location);
export const ACTIVE_SAVE_KEY=SAVE_PROFILE.key;
