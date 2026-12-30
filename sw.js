const scope=self.registration.scope;
const files={"index.html": "1b6897e4b05581d05e13bb594725b7cd5ec342d3d38f8eeb9e1cd2a5a44eda4e", "manifest.webmanifest": "f9d3c59f37b99a987e40e28abd04c459425b1fc10ba9eee675408aef15dae8c8", "icon.png": "d1954d6a81a84dbebf4542d9dc8b6057e0e0b3e3fe93e436fa36858e85924bd5", "small.png": "3ebe2b3a5d955b9a5ddf905d8e41284efe680d1625574b370b13637144180a34"};
const key='little-grove-v4.1.0-0abc40aa917afe06:'+scope;
const paths=Object.keys(files).map(name=>new URL(name,scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const ready=await Promise.all(paths.map(async(url,i)=>{
  const response=await fetch(url,{cache:'reload'});
  if(!response.ok||response.redirected)throw Error('Incomplete release');
  const bytes=await response.clone().arrayBuffer();
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
  if(digest!==Object.values(files)[i])throw Error('Release files do not match');
  return response
 }));
 const cache=await caches.open(key);
 await Promise.all(ready.map((r,i)=>cache.put(paths[i],r)))
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k!==key&&/^little-grove-v[0-9.]+(-[a-f0-9]+)?:/.test(k)&&k.slice(k.indexOf(':')+1)===scope).map(k=>caches.delete(k).catch(()=>false)))
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);url.search='';url.hash='';
 const path=url.href===scope?paths[0]:url.href;
 if(!paths.includes(path))return;
 event.respondWith(caches.open(key).then(async cache=>(await cache.match(path))||fetch(event.request)))
});
self.addEventListener('message',e=>{if(e.data==='activate')e.waitUntil(self.skipWaiting())});
