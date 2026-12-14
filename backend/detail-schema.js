const str=n=>v=>typeof v==='string'&&v.length<=n;
const bool=v=>typeof v==='boolean';
const num=(a,b)=>v=>Number.isFinite(v)&&v>=a&&v<=b;
const list=(n,f)=>v=>Array.isArray(v)&&v.length<=n&&v.every(f);
const record=rules=>v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).every(([k,x])=>Object.hasOwn(rules,k)&&(x===null||rules[k](x)));
const px=num(0,100000);
export const validDetails=record({general:record({userAgent:str(512),platform:str(80),mobile:bool,languages:list(12,str(40)),timeZone:str(80),localTime:str(160),cookies:bool,online:bool,doNotTrack:str(16),osVersion:str(80),architecture:str(40),bitness:str(16),browser:list(12,record({brand:str(80),version:str(80)}))}),display:record({width:px,height:px,availableWidth:px,availableHeight:px,viewportWidth:px,viewportHeight:px,pixelRatio:num(0,32),colorDepth:num(0,128),orientation:str(40),touchPoints:num(0,100),darkMode:bool,hdr:bool}),hardware:record({logicalCores:num(1,4096),memoryGB:num(0,4096),gpu:str(512)}),network:record({effectiveType:v=>['slow-2g','2g','3g','4g'].includes(v),downlinkMbps:num(0,100000),rttMs:num(0,120000),saveData:bool}),battery:record({level:num(0,100),charging:bool})});
