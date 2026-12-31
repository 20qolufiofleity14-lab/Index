/* オフライン用：一度開いた版を端末に覚えておき、電波がないときはそれを出す。
   ふだんは毎回ネットの最新版を取りに行く（4秒で返ってこなければ保存版）。 */
const V='mini-v3';
const CORE=['./','./index.html','./tools/list.json','/Academylab/k.js'];
/* 棚のファイル名（scripts/build_list.py が書き換える） */
const FILES=['MeWei+ezluWwv+eXhV/lsI7lhaXjgYLjgpPjgaHjgofjgZMuaHRtbA==','MjHmsLTphbjljJbphbXntKDmrKDmkI3nl4df6Ki65pat44Go5rK755mCLmh0bWw=','QUxQ44Ki44Kk44K944K244Kk44OgLmh0bWw=','Q2Hpqqhf5L2OQ2Hpq5hDYeOBj+OCi+eXhS5odG1s','REtB5Yid55mC44GC44KT44Gh44KH44GTLmh0bWw=','RU5ET19RVUVTVC5odG1s','Rkhf6auY5qe75a6j6KiALmh0bWw=','SUdGLTHln7rmupblgKQuaHRtbA==','SlNQRTU5X+WNmOiqnuW4sy5odG1s','T1RD5qyg5pCN55eHLmh0bWw=','UElDVV/jg57jg4vjg6XjgqLjg6suaHRtbA==','VFJI6LKg6I236Kmm6aiTLmh0bWw=','44GP44KL55eFX+mRkeWIpeOBqOijnOWFheeZguazlS5odG1s','44Kk44Oz44OG44Oz44K344OW44Kz44O844K5X+WGheWIhuazjOOCu+ODn+ODiuODvC5odG1s','44Kq44K344OA44K3Lmh0bWw=','44Kr44Or44OL44OB44Oz5qyg5LmP55eHLmh0bWw=','44K944Kw44Or44O844OkX0lHRi1J6KmV5L6hLmh0bWw=','44OV44Kn44OL44Or44Kx44OI44Oz5bC/55eHX1BLVS5odG1s','44Od44OB6YGT5aC0Lmh0bWw=','44Op44Kk44K944K+44O844Og55eFX+S7leWIhuOBkemBk+WgtC5odG1s','44Oq44Oz44Kv6ZuGLmh0bWw=','5LqI5ris6Lqr6ZW3X+aIkOmVt+absue3mi5odG1s','5L2O5qCE6aSK44Gu5oyH5qiZLmh0bWw=','5L2O6KGA57OWX+OCseODiOODs+S9k0ZGQeioiOeuly5odG1s','5YWI5aSp5oCn44Oh44OI44OY44Oi44Kw44Ot44OT44Oz6KGA55eHX0hiTS5odG1s','5YWI5aSp5oCn5Ymv6IWO6YGO5b2i5oiQX0NBSC5odG1s','5YWI5aSp5oCn55Sy54q26IW65qmf6IO95L2O5LiL55eHX0dMMjAyMS5odG1s','5YaF5YiG5rOM5Yid6Ki644K144Oe44OqX+ODhuODs+ODl+ODrC5odG1s','5Yid6Ki644OK44OTLmh0bWw=','5Yip5bC/6Jas44GC44KT44Gh44KH44GTLmh0bWw=','5aaK5aig44Go6JasX+WmiuWppuOBuOOBruWHpuaWuS5odG1s','5bCP5YWQ44Gu55qu6Iaa5YaZ55yf5Zuz6ZGRLmh0bWw=','5bCP5YWQ44OQ44K744OJ44Km55eFXzIwMTZHTC5odG1s','5bCP5YWQ5L2O6KGA57OWX+OBguOCk+OBoeOCh+OBky5odG1s','5bKh5bGx5Zyw5pa55LyaOTlf6KaL44Gp44GT44KNLmh0bWw=','5oCd5pil5pyf5pep55m655eHLmh0bWw=','5oCl5oCn6auYTmFf5bC/5bSp55eHX+aAneiAg+azlS5odG1s','5oqX44GM44KT5Ymk44Go5YaF5YiG5rOMLmh0bWw=','5pep55m65Lmz5oi/Lmh0bWw=','5qmL5pys55eFLmh0bWw=','5rC0TmFf5bC/5bSp55eHU0lBREguaHRtbA==','5rC044Go5aGp44Gu44K/44Oz44KvX05h6Ly45ray44K344Of44Ol44Os44O844K/Lmh0bWw=','5rOo5bCE6YedX+ODh+ODkOOCpOOCuS5odG1s','55Sy54q26IW66IWrLmh0bWw=','55S35oCnQ1BQX+ayu+eZgueuoeeQhi5odG1s','56e75qSN5b6MX+WGheWIhuazjOODleOCqeODreODvC5odG1s','6ISC6IKq6YW45Luj6Kyd55Ww5bi455eHX1ZMQ0FEX01DQUQuaHRtbA==','6Jas55So6YeP44GC44KT44Gh44KH44GTLmh0bWw=','6KGA5ry/44Ki44Of44OO6YW45YiG5p6QLmh0bWw=','6LKg6I236Kmm6aiT44GC44KT44Gh44KH44GTLmh0bWw=','6L+F6YCfQUNUSOippumok1/jgYLjgpPjgaHjgofjgZMuaHRtbA==','6Y6u6Z2Z6Y6u55ebX+ODn+ODgOOCvuODqeODoF/jgrHjgr/jg5/jg7MuaHRtbA=='];
const nm=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);
  await Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})));
  await Promise.all(FILES.map(f=>c.add(new Request('tools/'+encodeURIComponent(nm(f)),{cache:'reload'})).catch(()=>{})));
})());self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('mini-')&&k!==V)await caches.delete(k);await self.clients.claim()})())});
const FONT=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
async function put(req,res){try{if(res&&(res.ok||res.type==='opaque')){const c=await caches.open(V);await c.put(req,res.clone())}}catch(_){}return res}
async function fromCache(req){return (await caches.match(req,{ignoreSearch:true}))||(req.mode==='navigate'?await caches.match('./',{ignoreSearch:true})||await caches.match('./index.html'):undefined)}
async function netFirst(req){
  const net=fetch(req,{cache:'no-store'}).then(r=>put(req,r));
  const timer=new Promise(ok=>setTimeout(ok,4000,'t'));
  try{const r=await Promise.race([net,timer]);if(r!=='t')return r;const c=await fromCache(req);return c||await net}
  catch(_){const c=await fromCache(req);if(c)return c;throw _}
}
async function cacheFirst(req){const c=await caches.match(req);if(c)return c;return put(req,await fetch(req))}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(FONT.test(r.url))return e.respondWith(cacheFirst(r));
  /* 写真の束は版番号つき。一度読んだら端末のものを使う */
  if(u.origin===location.origin&&u.pathname.includes('/tools/zukan/')&&u.search)return e.respondWith(cacheFirst(r));
  if(u.origin===location.origin)e.respondWith(netFirst(r));
});
