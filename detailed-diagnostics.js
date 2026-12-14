const read = async fn => {try{return (await fn()) ?? null}catch{return null}};
export async function collectDetails(consented){
 if(consented!==true)return null;
 const n=navigator,s=screen,c=n.connection;
 const [battery,ua,gpu]=await Promise.all([
  read(async()=>{const b=await n.getBattery();return {level:Math.round(b.level*100),charging:b.charging}}),
  read(()=>n.userAgentData.getHighEntropyValues(['platformVersion','architecture','bitness','fullVersionList'])),
  read(()=>{const gl=document.createElement('canvas').getContext('webgl');const ext=gl?.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null})
 ]);
 return {
  general:{userAgent:n.userAgent,platform:n.userAgentData?.platform??n.platform,mobile:n.userAgentData?.mobile??null,languages:Array.from(n.languages??[]),timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone,localTime:new Date().toString(),cookies:n.cookieEnabled,online:n.onLine,doNotTrack:n.doNotTrack??null,osVersion:ua?.platformVersion??null,architecture:ua?.architecture??null,bitness:ua?.bitness??null,browser:ua?.fullVersionList??n.userAgentData?.brands??null},
  display:{width:s.width,height:s.height,availableWidth:s.availWidth,availableHeight:s.availHeight,viewportWidth:innerWidth,viewportHeight:innerHeight,pixelRatio:devicePixelRatio,colorDepth:s.colorDepth,orientation:s.orientation?.type??null,touchPoints:n.maxTouchPoints??null,darkMode:matchMedia('(prefers-color-scheme: dark)').matches,hdr:matchMedia('(dynamic-range: high)').matches},
  hardware:{logicalCores:n.hardwareConcurrency??null,memoryGB:n.deviceMemory??null,gpu},
  network:{effectiveType:c?.effectiveType??null,downlinkMbps:c?.downlink??null,rttMs:c?.rtt??null,saveData:c?.saveData??null},
  battery
 };
}
