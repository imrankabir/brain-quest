import {ISLANDS} from '../data/islands.js';
const EXPORT_VERSION=1;
const EXPORT_STORES=['players','progress','results','skills','achievements','dailyActivity','parentSettings'];
const ISLAND_IDS=new Set(ISLANDS.map(x=>x.id));
const finite=(value,min=0)=>Number.isFinite(Number(value))&&Number(value)>=min;
export class DataManagementService{
 constructor(db){this.db=db}
 async exportData(){const data={schemaVersion:EXPORT_VERSION,app:'BrainQuest',exportedAt:new Date().toISOString(),stores:{}};for(const store of EXPORT_STORES)data.stores[store]=await this.db.all(store);return data}
 validate(data){
  if(!data||data.app!=='BrainQuest'||data.schemaVersion!==EXPORT_VERSION||!data.stores||typeof data.stores!=='object')throw new Error('This file is not a supported BrainQuest backup.');
  for(const store of EXPORT_STORES){const rows=data.stores[store]??[];if(!Array.isArray(rows))throw new Error(`Backup section ${store} is invalid.`);for(const row of rows){if(!row||typeof row!=='object'||Array.isArray(row)||typeof row.id!=='string'||!row.id.trim())throw new Error(`Backup contains an invalid record in ${store}.`);
   if(store==='players'&&(typeof row.nickname!=='string'||!row.nickname.trim()||row.nickname.length>18))throw new Error('A child profile in this backup is invalid.');
   if(store==='progress'&&(typeof row.playerId!=='string'||!ISLAND_IDS.has(row.island)||!row.completed||typeof row.completed!=='object'||!finite(row.unlocked,1)||!finite(row.stars)||!finite(row.crystals)))throw new Error('A progress record in this backup is invalid.');
   if(store==='results'&&(typeof row.playerId!=='string'||!ISLAND_IDS.has(row.island)||!finite(row.level,1)||typeof row.completed!=='boolean'||!finite(row.duration)))throw new Error('A game result in this backup is invalid.');
   if(store==='skills'&&(typeof row.playerId!=='string'||typeof row.skill!=='string'||!finite(row.difficulty,1)||Number(row.difficulty)>5))throw new Error('A skill record in this backup is invalid.');
   if(store==='achievements'&&(typeof row.playerId!=='string'||typeof row.achievementId!=='string'))throw new Error('An achievement record in this backup is invalid.');
   if(store==='dailyActivity'&&(typeof row.playerId!=='string'||typeof row.date!=='string'||!finite(row.durationSeconds)||!finite(row.sessions)))throw new Error('A daily activity record in this backup is invalid.');
   if(store==='parentSettings'&&(typeof row.id!=='string'||!Array.isArray(row.allowedIslands)||row.allowedIslands.some(id=>!ISLAND_IDS.has(id))))throw new Error('A parental settings record in this backup is invalid.');
  }}return true;
 }
 async importData(fileText){let data;try{data=JSON.parse(fileText)}catch{throw new Error('The selected backup is not valid JSON.')}this.validate(data);let count=0;for(const store of EXPORT_STORES)for(const row of data.stores[store]??[]){await this.db.put(store,row);count++}return count}
 async resetAll(){for(const store of EXPORT_STORES)for(const row of await this.db.all(store))await this.db.delete(store,row.id);await this.db.delete('parentAuth','parent-access');for(const key of Object.keys(localStorage))if(key.startsWith('bq-'))localStorage.removeItem(key)}
 async deleteProfile(profileId){for(const store of ['players','progress','results','skills','achievements','dailyActivity','parentSettings'])for(const row of await this.db.all(store))if(row.playerId===profileId||row.id===profileId||row.id.startsWith(`${profileId}:`))await this.db.delete(store,row.id);for(const key of Object.keys(localStorage))if(key.startsWith(`bq-playtime:${profileId}:`))localStorage.removeItem(key);if(localStorage.getItem('bq-active-player')===profileId)localStorage.removeItem('bq-active-player')}
}
