const site = 'https://no-in-survive.kro.kr';
const fields = { orientation: ['portrait','landscape'], pixelDensity: ['standard','high'], touch: null, hover: null, webgl1: null, wasm: null, webAudio: null, gamepad: null, saveData: null };
const optional = { webgpu: null, serviceWorker: null, localStorage: null, screenSize: ['small','medium','large'] };

export default { async fetch(req, env) {
  if (new URL(req.url).pathname !== '/api/diagnostics') return new Response(null, {status:404});
  if (req.headers.get('Origin') !== site) return new Response(null, {status:403});
  const headers = {'Access-Control-Allow-Origin':site,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin','Cache-Control':'no-store'};
  const reply = (status, data) => Response.json(data, {status, headers});
  if (req.method === 'OPTIONS') return new Response(null, {status:204, headers});
  if (req.method !== 'POST') return reply(405, {error:'method'});
  if (req.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') return reply(415, {error:'type'});
  if (!req.body) return reply(400, {error:'body'});
  let report;
  try {
    const reader = req.body.getReader(), decoder = new TextDecoder('utf-8', {fatal:true});
    let text = '', size = 0;
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 1024) { await reader.cancel(); return reply(413, {error:'size'}); }
      text += decoder.decode(value, {stream:true});
    }
    report = JSON.parse(text + decoder.decode());
  } catch { return reply(400, {error:'body'}); }
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  if (!object(report) || Object.keys(report).some(key => !['viewport','webgl2','compatibility'].includes(key)) || !['small','medium','large'].includes(report.viewport) || typeof report.webgl2 !== 'boolean') return reply(400, {error:'fields'});
  const extra = report.compatibility;
  const accepted = {...fields, ...optional};
  if (extra !== undefined && (!object(extra) || Object.keys(fields).some(key => !Object.hasOwn(extra,key)) || Object.entries(extra).some(([key,value]) => !Object.hasOwn(accepted,key) || (value !== null && (accepted[key] ? !accepted[key].includes(value) : typeof value !== 'boolean'))))) return reply(400, {error:'compatibility'});
  try {
    const values = [report.viewport, Number(report.webgl2)];
    const stmt = extra === undefined
      ? env.DB.prepare('INSERT INTO playtest_diagnostics (viewport, webgl2) VALUES (?, ?)').bind(...values)
      : env.DB.prepare('INSERT INTO playtest_diagnostics (viewport, webgl2, compatibility_json) VALUES (?, ?, ?)').bind(...values, JSON.stringify(extra));
    const result = await stmt.run();
    return result.success ? reply(201, {saved:true}) : reply(500, {error:'save'});
  } catch { return reply(500, {error:'save'}); }
}};
