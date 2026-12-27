// PWA 离线缓存：静态资源 cache-first，posts.json stale-while-revalidate
const CACHE='huocai-blog-v2';
const CORE=['./','index.html','article.html','editor.html','columns.html','tools.html','roadmap.html',
'about.html','projects.html','links.html','archive.html','styles.css','md.js','site.js','app.js',
'article.js','editor.js','columns.js','tools.js','roadmap.js','archive.js','comments.js',
'blog-config.js','manifest.webmanifest','icon.svg','feed.xml'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin)return;
  if(url.pathname.endsWith('posts.json')){
    e.respondWith(caches.open(CACHE).then(async cache=>{
      const cached=await cache.match(e.request);
      const network=fetch(e.request).then(r=>{cache.put(e.request,r.clone());return r;}).catch(()=>cached);
      return cached||network;
    }));
    return;
  }
  e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(r=>{
    const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r;
  }).catch(()=>caches.match('index.html'))));
});
