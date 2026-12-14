const site='https://no-in-survive.kro.kr';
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
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>512){await reader.cancel();return reply(413,{error:'size'})}text+=decoder.decode(value,{stream:true})}
  report=JSON.parse(text+decoder.decode());
 }catch{return reply(400,{error:'body'})}
 if(!report||typeof report!=='object'||Object.keys(report).length!==2||!['small','medium','large'].includes(report.viewport)||typeof report.webgl2!=='boolean')return reply(400,{error:'fields'});
 try{const result=await env.DB.prepare('INSERT INTO playtest_diagnostics (viewport, webgl2) VALUES (?, ?)').bind(report.viewport,Number(report.webgl2)).run();return result.success?reply(201,{saved:true}):reply(500,{error:'save'})}catch{return reply(500,{error:'save'})}
}};
