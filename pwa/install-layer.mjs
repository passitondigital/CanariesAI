const swScript=`const V='canaries-pwa-v1',OFFLINE='/offline';
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll([OFFLINE,'/canaries-site/styles.css','/canaries-site/logo.webp'])).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.mode!=='navigate')return;e.respondWith(fetch(r).catch(()=>caches.match(OFFLINE)));});
`;
const swRegister="if('serviceWorker' in navigator){addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});}";
const offlinePage='<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>You’re offline – Canaries AI</title><meta name="robots" content="noindex"><meta name="theme-color" content="#fffdf5"><link rel="stylesheet" href="/canaries-site/styles.css"></head><body><header class="site-header"><div class="wrap bar"><a class="brand" href="/"><img src="/canaries-site/logo.webp" alt="" width="56" height="56"><span>Canaries <b>AI</b></span></a></div></header><main id="main"><section class="wrap section page-head"><p class="eyebrow">No connection</p><h1>You’re offline</h1><p>Canaries AI needs an internet connection. Check your Wi‑Fi or mobile data, then try again.</p><div class="actions"><a class="button" href="/">Try again</a></div></section></main></body></html>';
const pwaHead=installHead+'<script src="/app-register.js" defer></script>';
function installReply(request,body,type,cache='no-cache'){
 return new Response(request.method==='HEAD'?null:body,{headers:{'content-type':type,'cache-control':cache,'x-content-type-options':'nosniff','referrer-policy':'strict-origin-when-cross-origin'}});
}
export default {async fetch(request,env,ctx){
 if(request.method!=='GET'&&request.method!=='HEAD')return originalCanaries.fetch(request,env,ctx);
 const url=new URL(request.url),path=url.pathname;
 const isInstallAsset=path==='/manifest.webmanifest'||path==='/install-app'||path==='/sw.js'||path==='/app-register.js'||path==='/offline'||Object.hasOwn(installIcons,path);
 if(isInstallAsset&&(url.hostname==='canariesai.com'||url.hostname==='www.canariesai.com')){
  if(url.hostname==='www.canariesai.com'){url.hostname='canariesai.com';return Response.redirect(url,308);}
  if(path==='/manifest.webmanifest')return installReply(request,JSON.stringify(installManifest),'application/manifest+json; charset=utf-8');
  if(path==='/install-app')return installReply(request,installPage,'text/html; charset=utf-8');
  if(path==='/sw.js')return installReply(request,swScript,'text/javascript; charset=utf-8');
  if(path==='/app-register.js')return installReply(request,swRegister,'text/javascript; charset=utf-8');
  if(path==='/offline')return installReply(request,offlinePage,'text/html; charset=utf-8');
  return installReply(request,Uint8Array.from(atob(installIcons[path]),c=>c.charCodeAt(0)),'image/png','public, max-age=86400');
 }
 const response=await originalCanaries.fetch(request,env,ctx);
 if(url.hostname!=='canariesai.com'||request.method!=='GET'||response.status!==200||!response.headers.get('content-type')?.startsWith('text/html'))return response;
 const html=await response.text(),headers=new Headers(response.headers);
 headers.delete('content-length'); headers.delete('etag');
 let page=html.includes('rel="manifest"')?html.replace('</head>','<script src="/app-register.js" defer></script></head>'):html.replace('</head>',pwaHead+'</head>');
 if(path==='/')page=page.replace('<small>© Canaries AI</small>','<a href="/install-app">Install the app</a><small>© Canaries AI</small>');
 return new Response(page,{status:response.status,headers});
}};
