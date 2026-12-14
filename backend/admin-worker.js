const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const reply=(body,status=200,extra={})=>new Response(body,{status,headers:{...headers,...extra}});
const esc=v=>String(v??'Unknown').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc=new TextEncoder();
async function allowed(req,secret){
 const auth=req.headers.get('Authorization')||'';
 if(!auth.startsWith('Basic ')||auth.length>1024)return false;
 try{const [a,b]=await Promise.all([atob(auth.slice(6)),`operator:${secret}`].map(s=>crypto.subtle.digest('SHA-256',enc.encode(s))));return crypto.subtle.timingSafeEqual(a,b)}catch{return false}
}
const flag=v=>v==null?'Unknown':v?'Yes':'No';
const card=(name,rows)=>`<section><h2>${esc(name)}</h2><dl>${rows.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></section>`;
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(url.protocol!=='https:'||url.pathname!=='/')return reply('Not found',404);
 if(!/^[A-Za-z0-9_-]{32,128}$/.test(env.ADMIN_PASSWORD||''))return reply('Dashboard not configured',503);
 if(!await allowed(req,env.ADMIN_PASSWORD))return reply('Login required',401,{'WWW-Authenticate':'Basic realm="Playtest dashboard", charset="UTF-8"'});
 if(req.method!=='GET')return reply('Method not allowed',405,{Allow:'GET'});
 const id=url.searchParams.get('id');
 if(id!==null&&(!/^[1-9][0-9]*$/.test(id)||!Number.isSafeInteger(Number(id))))return reply('Invalid submission ID',400);
 try{
 const {results}=await env.DB.prepare('SELECT id FROM playtest_diagnostics ORDER BY id DESC LIMIT 20').all();
 const selected=id===null?results[0]?.id:Number(id);
 const row=selected===undefined?null:await env.DB.prepare('SELECT id, submitted_at, viewport, webgl2, compatibility_json FROM playtest_diagnostics WHERE id = ?').bind(selected).first();
 if(id!==null&&!row)return reply('Submission not found',404);
 const x=row?.compatibility_json?JSON.parse(row.compatibility_json):{};
 const extra=(key,fmt=v=>v)=>!Object.hasOwn(x,key)?'Not collected':x[key]===null?'Unknown':fmt(x[key]);
 const cards=row?[card('General',[['Submission',row.id],['Stored at (UTC)',row.submitted_at]]),card('Display',[['Viewport',row.viewport],['Screen width category',extra('screenSize')],['Orientation',extra('orientation')],['Pixel density',extra('pixelDensity')],['Touch',extra('touch',flag)],['Hover',extra('hover',flag)]]),card('Hardware',[['Hardware details','Not collected']]),card('Network',[['Data Saver',extra('saveData',flag)]]),card('Battery',[['Battery details','Not collected']]),card('Features',[['WebGL 1',extra('webgl1',flag)],['WebGL 2',flag(row.webgl2)],['WebGPU API',extra('webgpu',flag)],['WebAssembly',extra('wasm',flag)],['Web Audio',extra('webAudio',flag)],['Gamepad API',extra('gamepad',flag)],['Service Worker API',extra('serviceWorker',flag)],['Local storage API',extra('localStorage',flag)]])].join(''):'<p>No submissions yet.</p>';
 return reply(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Playtest Diagnostics</title><style>*{box-sizing:border-box}body{margin:0;padding:24px;background:#0b0f14;color:#d7e2ee;font:15px/1.5 system-ui}h1,h2,a{color:#4de1c1}nav{display:flex;flex-wrap:wrap;gap:12px;margin:16px 0}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:14px}section{background:#121923;border:1px solid #1f2b3a;border-radius:10px;padding:14px}h2{font-size:16px;margin:0}dl{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:0}dt{color:#a1b0c1}dd{margin:0;overflow-wrap:anywhere}</style><h1>Playtest Diagnostics</h1><p>Operator view · One row per submission</p><nav aria-label="Recent submissions">${results.map(({id})=>`<a href="?id=${esc(id)}">#${esc(id)}</a>`).join('')}</nav><main>${cards}</main></html>`);
 }catch{return reply('Dashboard unavailable',503)}
}};
