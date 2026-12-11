var CACHE = 'goo-code-v3';
var ASSETS = ['./', './index.html', './manifest.json', './icon.svg'];
self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS); }).catch(function(){}));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ if(k !== CACHE) return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET' || req.url.indexOf(self.location.origin) !== 0) return;
  e.respondWith(
    caches.match(req, {ignoreSearch:true}).then(function(hit){
      if(hit){
        fetch(req).then(function(res){ if(res && res.status===200){ caches.open(CACHE).then(function(c){ c.put(req, res.clone()); }); } }).catch(function(){});
        return hit;
      }
      return fetch(req).then(function(res){
        if(res && res.status===200 && res.type==='basic'){ var copy=res.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); }
        return res;
      }).catch(function(){ return caches.match('./index.html'); });
    })
  );
});
