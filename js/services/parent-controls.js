import {ISLANDS} from '../data/islands.js';
export const DEFAULT_PARENT_CONTROLS=Object.freeze({dailyLimitMinutes:45,restReminderMinutes:20,schedule:{enabled:false,startHour:7,endHour:20},allowedIslands:ISLANDS.map(x=>x.id),hintsEnabled:true,adaptiveEnabled:true,soundEffects:true,music:false});
export class ParentControlsService{
 constructor(db){this.db=db}
 async get(profileId){const saved=await this.db.get('parentSettings',profileId);return{...DEFAULT_PARENT_CONTROLS,...saved,schedule:{...DEFAULT_PARENT_CONTROLS.schedule,...(saved?.schedule||{})},allowedIslands:Array.isArray(saved?.allowedIslands)?saved.allowedIslands:[...DEFAULT_PARENT_CONTROLS.allowedIslands]}}
 async save(profileId,input){const allowed=new Set(ISLANDS.map(x=>x.id));const value={id:profileId,dailyLimitMinutes:Math.max(5,Math.min(180,Number(input.dailyLimitMinutes)||45)),restReminderMinutes:Math.max(0,Math.min(120,Number(input.restReminderMinutes)||0)),schedule:{enabled:Boolean(input.schedule?.enabled),startHour:Math.max(0,Math.min(23,Number(input.schedule?.startHour)||0)),endHour:Math.max(0,Math.min(23,Number(input.schedule?.endHour)||0))},allowedIslands:(input.allowedIslands||[]).filter(x=>allowed.has(x)),hintsEnabled:Boolean(input.hintsEnabled),adaptiveEnabled:Boolean(input.adaptiveEnabled),soundEffects:Boolean(input.soundEffects),music:Boolean(input.music),updatedAt:new Date().toISOString()};await this.db.put('parentSettings',value);return this.get(profileId)}
 isWithinSchedule(settings,date=new Date()){if(!settings.schedule.enabled)return true;const h=date.getHours(),start=settings.schedule.startHour,end=settings.schedule.endHour;if(start===end)return true;return start<end?h>=start&&h<end:h>=start||h<end}
 islandAllowed(settings,islandId){return settings.allowedIslands.includes(islandId)}
}
