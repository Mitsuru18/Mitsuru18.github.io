// Exact supported historical/public ID sets; not a plugin registry.
// rig46: 'stepfrontkick' (前蹴り, added as its own technique in rig45) joins
// both sets. Without it, battle-runtime-contract evidence() rejects any
// battle whose fighters carry it ('foreign equipment'), so a match against
// the jp-dojo-2 teacher — or any fight with 前蹴り equipped — throws inside
// the stamped createBattle and the fight never starts (the preparing-match
// overlay stays up). The id is also needed on the tournament side so a
// saved cup battle carrying it still validates.
export const PUBLIC_MAIN_IDS=["jab","frontkick","cross","hook","roundkick","sidekick","lowkick","knee","highkick","spinkick","jumpkick","crouchpunch","crouchlowkick","crouch","jump","guard","sway","horizontalelbow","pushkick","dutchlow","elbow","bolopunch","spear","axekick","midguard","lowguard","bodyuppercut","uppercut","stepfrontkick","push"];
export const CUP_IDS=["jab","frontkick","cross","hook","roundkick","sidekick","lowkick","knee","highkick","spinkick","jumpkick","crouchpunch","crouchlowkick","crouch","jump","guard","sway","uppercut","backfist","hammerfist","backkick","flyingknee","horizontalelbow","pushkick","dutchlow","elbow","bolopunch","spear","axekick","midguard","lowguard","bodyuppercut","stepfrontkick","push"];
