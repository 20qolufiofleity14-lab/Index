// 制作物の中身を暗号化・取り出しするツール（各リポジトリの lock.mjs は同じもの。元は Academylab/tools/lock.mjs）
//   LAB_KEY=鍵 node lock.mjs open  <作業用フォルダ>   … 鍵を外して、作業用フォルダ（リポジトリの外）に全部取り出す
//   LAB_KEY=鍵 node lock.mjs close <作業用フォルダ>   … 直した中身を暗号化してリポジトリに戻す（変わった分だけ）
//   node lock.mjs check                               … 鍵のかかっていないファイルが混ざっていないか確かめる（コミット前に必ず）
// 鍵はリポジトリに書かない。取り出した中身（作業用フォルダ）はコミットしない。
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto'; import {execFileSync} from 'node:child_process';
const [cmd,dirArg,flag]=process.argv.slice(2);
const ROOT=execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim();
const conf=fs.existsSync(path.join(ROOT,'lock.json'))?JSON.parse(fs.readFileSync(path.join(ROOT,'lock.json'),'utf8')):{};
const OPEN=/^(README\.md|lock\.mjs|lock\.json|sw\.js|manifest\.(json|webmanifest)|\..*)$/;      // 鍵をかけないもの
const LOCK=/\.(html?|js|json|md|txt)$/i, PACK=conf.pack||null, PF='img.pack';
const skip=f=>OPEN.test(f)||(conf.skip||[]).some(s=>s.endsWith('/')?f.startsWith(s):f===s);
const should=f=>!skip(f)&&LOCK.test(f), inPack=f=>PACK&&f.startsWith(PACK+'/');
const key=()=>{ const b=Buffer.from(process.env.LAB_KEY||'','base64url'); if(b.length!==32) throw new Error('LAB_KEY がない、または長さが違います'); return b; };
const enc=b=>{ const iv=crypto.randomBytes(12), c=crypto.createCipheriv('aes-256-gcm',key(),iv); return Buffer.concat([iv,c.update(b),c.final(),c.getAuthTag()]); };
const dec=b=>{ const d=crypto.createDecipheriv('aes-256-gcm',key(),b.subarray(0,12)); d.setAuthTag(b.subarray(-16)); return Buffer.concat([d.update(b.subarray(12,-16)),d.final()]); };
const RE=/(?:^|id="lk">)LAB1:([A-Za-z0-9+/=]{40,})/;
const isLocked=s=>RE.test(s);
const unlock=s=>zlib.gunzipSync(dec(Buffer.from(RE.exec(s)[1],'base64')));
const lockTxt=b=>'LAB1:'+enc(zlib.gzipSync(b,{level:9})).toString('base64');
const stub=(b,pv)=>{ const s=b.toString('utf8'), m=/<meta\s+name="theme-color"\s+content="(#[0-9a-fA-F]{3,8})"/.exec(s), bg=m?m[1]:'#fff';
  return `<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="robots" content="noindex,nofollow,noarchive"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>404 Not Found</title>
<style>.f{display:none;font:14px sans-serif;color:#888;text-align:center;margin-top:40vh}.e .f{display:block}</style>
<script src="/Academylab/k.js" data-lk data-bg="${bg}"${pv?` data-pack="${PF}?v=${pv}"`:''} onerror="document.documentElement.className='e'"></script>
</head><body><p class="f">404 Not Found</p>
<script type="text/plain" id="lk">${lockTxt(b)}</script>
</body></html>
`; };
const walk=(d,b='')=>fs.readdirSync(path.join(d,b),{withFileTypes:true}).flatMap(e=>{ if(e.name==='.git'||e.name==='node_modules') return []; const p=b?b+'/'+e.name:e.name; return e.isDirectory()?walk(d,p):[p]; });
const MAN='.lab.json', sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const wr=(f,b)=>{ fs.mkdirSync(path.dirname(f),{recursive:true}); fs.writeFileSync(f,b); };
const unpack=b=>{ const o={}, n=b.readUInt32LE(0), h=JSON.parse(b.subarray(4,4+n)); let p=4+n; for(const [name,size] of h){ o[name]=b.subarray(p,p+size); p+=size; } return o; };
if(cmd==='open'||cmd==='close'){ if(!dirArg) throw new Error('作業用フォルダを指定してください'); const D=path.resolve(dirArg);
  if((D+'/').startsWith(ROOT+'/')) throw new Error('作業用フォルダはリポジトリの外にしてください'); key();
  if(cmd==='open'){ if(fs.existsSync(D)&&fs.readdirSync(D).length) throw new Error('作業用フォルダが空ではありません'); const man={};
    for(const f of walk(ROOT)){ const b=fs.readFileSync(path.join(ROOT,f)); man[f]=sha(b);
      if(PACK&&f===PF){ const o=unpack(dec(b)); for(const n in o) wr(path.join(D,PACK,n),o[n]); continue; }
      const s=should(f)?b.toString('utf8'):''; wr(path.join(D,f),s&&isLocked(s)?unlock(s):b); }
    wr(path.join(D,MAN),JSON.stringify(man)); console.log('取り出しました → '+D); }
  else { const src=walk(D).filter(f=>f!==MAN), done=[], mf=path.join(D,MAN), init=flag==='--init'; let pv='';
    if(!init&&!fs.existsSync(mf)) throw new Error('open で取り出したフォルダではありません');
    const man=init?{}:JSON.parse(fs.readFileSync(mf,'utf8')), now=f=>{ const p=path.join(ROOT,f); return fs.existsSync(p)?sha(fs.readFileSync(p)):undefined; };
    /* 取り出した後に、リポジトリ側が別の人（別のスレッド）に直されていたら止める */
    if(!init){ const ch=[...new Set([...Object.keys(man),...src.filter(f=>!inPack(f))])].filter(f=>now(f)!==man[f]); if(ch.length) throw new Error('取り出した後にリポジトリ側が変わっています。最新を pull して、別のフォルダに open し直し、直しを移してください：\n'+ch.join('\n')); }
    if(PACK){ const T={webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml'}, fs1=src.filter(inPack).sort();
      const parts=fs1.map(f=>fs.readFileSync(path.join(D,f))), h=Buffer.from(JSON.stringify(fs1.map((f,i)=>[f.slice(PACK.length+1),parts[i].length,T[f.split('.').pop()]||'application/octet-stream']))), n=Buffer.alloc(4); n.writeUInt32LE(h.length);
      const pt=Buffer.concat([n,h,...parts]); pv=crypto.createHmac('sha256',key()).update(pt).digest('hex').slice(0,10);
      const pf=path.join(ROOT,PF); if(!fs.existsSync(pf)||!dec(fs.readFileSync(pf)).equals(pt)){ fs.writeFileSync(pf,enc(pt)); done.push(PF); } }
    for(const f of src){ if(inPack(f)) continue; const b=fs.readFileSync(path.join(D,f)), t=path.join(ROOT,f), cur=fs.existsSync(t)?fs.readFileSync(t):null;
      if(should(f)){ const s=cur&&cur.toString('utf8'), html=/\.html?$/i.test(f);
        if(s&&isLocked(s)&&unlock(s).equals(b)&&(!html||!pv||s.includes('?v='+pv))) continue;
        wr(t,html?stub(b,pv):lockTxt(b)); done.push(f); }
      else if(!cur||!cur.equals(b)){ wr(t,b); done.push(f); } }
    const keep=new Set(src); for(const f of walk(ROOT)) if(f!==PF&&!keep.has(f)&&(init||f in man)||inPack(f)){ fs.unlinkSync(path.join(ROOT,f)); done.push('削除 '+f); }
    const m2={}; for(const f of walk(ROOT)) m2[f]=now(f); fs.writeFileSync(mf,JSON.stringify(m2));
    console.log(done.length?'戻しました：\n'+done.join('\n'):'変わったところはありません'); } }
if(cmd==='check'||cmd==='close'){ const bad=walk(ROOT).filter(f=>inPack(f)||(should(f)&&!isLocked(fs.readFileSync(path.join(ROOT,f),'utf8'))));
  if(bad.length){ console.error('鍵がかかっていません：\n'+bad.join('\n')); process.exit(1); } console.log('OK：全部に鍵がかかっています'); }
else if(cmd!=='open') console.log('使い方は先頭のコメントを見てください');
