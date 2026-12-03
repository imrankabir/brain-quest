import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const manifest=JSON.parse(read('manifest.json'));
const sw=read('service-worker.js');
const html=read('index.html');
const app=read('js/app.js');
const translations=read('js/data/translations.js');

test('Phase 6 release and service worker cache are versioned v0.6.0',()=>{
 assert.equal(JSON.parse(read('package.json')).version,'0.6.0');
 assert.match(sw,/brainquest-v0\.6\.0/);
 assert.match(sw,/const CACHE_PREFIX = 'brainquest-'/);
});
test('service worker precaches every local runtime module, style and media asset',()=>{
 const match=sw.match(/const CORE_ASSETS = \[([\s\S]*?)\n\];/);
 assert.ok(match,'CORE_ASSETS array exists');
 const assets=JSON.parse('['+match[1]+']');
 for(const folder of ['js','css','assets']){
  const walk=dir=>fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(x=>{
   const rel=path.posix.join(dir,x.name);return x.isDirectory()?walk(rel):[rel];
  });
  for(const file of walk(folder))assert.ok(assets.includes('./'+file),`missing precache entry ${file}`);
 }
 for(const required of ['./','./index.html','./manifest.json'])assert.ok(assets.includes(required));
});
test('service worker uses atomic precache and versioned cache cleanup',()=>{
 assert.match(sw,/await cache\.addAll\(CORE_ASSETS\)/);
 assert.match(sw,/key\.startsWith\(CACHE_PREFIX\).*key !== CACHE_NAME/);
 assert.match(sw,/caches\.delete\(key\)/);
 assert.match(sw,/self\.clients\.claim\(\)/);
});
test('service worker does not force updates and accepts explicit update consent',()=>{
 assert.doesNotMatch(sw,/skipWaiting\(\)\s*\)\s*;\s*$/);
 assert.match(sw,/event\.data\?\.type === 'SKIP_WAITING'/);
 assert.match(sw,/BRAINQUEST_ACTIVATED/);
});
test('offline fetch strategy handles cached resources and navigation fallback',()=>{
 assert.match(sw,/cache\.match\(request/);
 assert.match(sw,/request\.mode === 'navigate'/);
 assert.match(sw,/cache\.match\('\.\/index\.html'\)/);
 assert.match(sw,/status: 503/);
 assert.match(sw,/url\.origin !== self\.location\.origin/);
});
test('manifest includes Android install icons and standalone display',()=>{
 assert.equal(manifest.display,'standalone');
 assert.ok(manifest.icons.some(x=>x.sizes==='192x192'&&x.type==='image/png'));
 assert.ok(manifest.icons.some(x=>x.sizes==='512x512'&&x.type==='image/png'));
 assert.ok(manifest.icons.some(x=>x.type==='image/svg+xml'&&x.purpose.includes('maskable')));
 for(const icon of manifest.icons){if(icon.type==='image/png')assert.ok(fs.existsSync(path.join(root,icon.src)));}
});
test('index exposes manifest, Apple touch icon, install, help, update and live status controls',()=>{
 assert.match(html,/rel="manifest"/);
 assert.match(html,/rel="apple-touch-icon"/);
 for(const id of ['offline-indicator','pwa-install-button','pwa-help-button','pwa-update-button'])assert.match(html,new RegExp(`id="${id}"`));
 assert.match(html,/aria-live="polite"/);
});
test('app handles browser install prompt and manual install help',()=>{
 assert.match(app,/beforeinstallprompt/);
 assert.match(app,/deferredInstallPrompt\.prompt\(\)/);
 assert.match(app,/appinstalled/);
 assert.match(app,/showInstallHelp/);
});
test('app offers user-controlled service worker updates and reloads on controller change',()=>{
 assert.match(app,/activeRegistration\.waiting\.postMessage\(\{type:'SKIP_WAITING'\}\)/);
 assert.match(app,/BRAINQUEST_OFFLINE_READY/);
 assert.match(app,/controllerchange/);
 assert.match(app,/registration\.update\(\)/);
});
test('online/offline status is event-driven and has accessible labels',()=>{
 assert.match(app,/addEventListener\('online',updateConnectionStatus\)/);
 assert.match(app,/addEventListener\('offline',updateConnectionStatus\)/);
 assert.match(app,/classList\.toggle\('is-offline'/);
});
test('English and Urdu include matching install/update/offline messages',()=>{
 for(const key of ['installApp','installHelp','updateReady','updateNow','offlineReady','appInstalled']){
  assert.match(translations,new RegExp(key+':'));
 }
 assert.equal((translations.match(/installApp:/g)||[]).length,2);
 assert.equal((translations.match(/installHelp:/g)||[]).length,2);
});
test('release documentation explains Android install, HTTPS, offline and update lifecycle',()=>{
 const docs=read('README.md')+read('RELEASE_NOTES_v0.6.0.md');
 for(const phrase of ['Android','HTTPS','offline','Update now','IndexedDB'])assert.ok(docs.toLowerCase().includes(phrase.toLowerCase()),phrase);
});
test('all four islands and all 90 levels remain in the Phase 5 data module',()=>{
 const source=read('js/data/islands.js');
 assert.match(source,/memory/);assert.match(source,/numbers/);assert.match(source,/logic/);assert.match(source,/pattern/);
 assert.match(source,/levels:\s*20/);assert.match(source,/levels:\s*30/);
 const counts=[...source.matchAll(/levels:\s*(\d+)/g)].map(x=>Number(x[1]));
 assert.equal(counts.reduce((a,b)=>a+b,0),90);
});
test('Phase 6 preserves IndexedDB v3 without adding destructive migration',()=>{
 const db=read('js/storage/database.js');
 assert.match(db,/DB_VERSION\s*=\s*3/);
 assert.doesNotMatch(sw,/indexedDB|deleteDatabase/);
});
