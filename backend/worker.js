import {validDetails} from './detail-schema.js';
const site='https://no-in-survive.kro.kr';
const required={orientation:['portrait','landscape'],pixelDensity:['standard','high'],touch:null,hover:null,webgl1:null,wasm:null,webAudio:null,gamepad:null,saveData:null};
const sizes=['small','medium','large'];
const allowed={...required,screenSize:sizes,webgpu:null,serviceWorker:null,localStorage:null};
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export default {async fetch(req,env){
 if(new URL(req.url).pathname!=='/api/diagnostics')return new Response(null,{status:404});
 if(req.headers.get('Origin')!==site)return new Response(null,{status:403});
 const headers={'Access-Control-Allow-Origin':site,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin','Cache-Control':'no-store'};
 const reply=(status,data)=>Response.json(data,{status,headers});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply(405,{error:'method'});
 if(req.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return reply(415,{error:'type'});
 if(!req.body)return reply(400,{error:'body'});
 let report;
 try{
  const reader=req.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let text='',size=0;
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();return reply(413,{error:'size'})}text+=decoder.decode(value,{stream:true})}
  report=JSON.parse(text+decoder.decode());
 }catch{return reply(400,{error:'body'})}
 if(!object(report)||Object.keys(report).some(k=>!['viewport','webgl2','compatibility','details','publicIpConsent'].includes(k))||!sizes.includes(report.viewport)||typeof report.webgl2!=='boolean')return reply(400,{error:'fields'});
 if(Object.hasOwn(report,'publicIpConsent')&&typeof report.publicIpConsent!=='boolean')return reply(400,{error:'consent'});
 const extra=report.compatibility;
 if(extra!==undefined&&(!object(extra)||Object.keys(required).some(k=>!Object.hasOwn(extra,k))||Object.entries(extra).some(([k,v])=>!Object.hasOwn(allowed,k)||(v!==null&&(allowed[k]?!allowed[k].includes(v):typeof v!=='boolean')))))return reply(400,{error:'compatibility'});
 if(report.details!==undefined&&(extra===undefined||!validDetails(report.details)))return reply(400,{error:'details'});
 let stored=report.details===undefined?extra:{...extra,details:report.details};
 if(report.publicIpConsent===true){
  const ip=req.headers.get('CF-Connecting-IP')?.trim();
  stored={...stored,publicIp:ip&&/^[0-9a-f:.]{1,45}$/i.test(ip)?ip:null};
 }
 try{
  const values=[report.viewport,Number(report.webgl2)];
  const stmt=stored===undefined?env.DB.prepare('INSERT INTO playtest_diagnostics (viewport, webgl2) VALUES (?, ?)').bind(...values):env.DB.prepare('INSERT INTO playtest_diagnostics (viewport, webgl2, compatibility_json) VALUES (?, ?, ?)').bind(...values,JSON.stringify(stored));
  return (await stmt.run()).success?reply(201,{saved:true}):reply(500,{error:'save'});
 }catch{return reply(500,{error:'save'})}
}};
