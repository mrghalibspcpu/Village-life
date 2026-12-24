// node play.mjs script.mjs  -> default export async (page, snap)
import c from '@sparticuz/chromium';import {chromium} from 'playwright-core';import http from 'http';import fs from 'fs';import path from 'path';
c.setGraphicsMode=true;const R=process.env.ROOT||'/home/user/Village-life/game/www';const T={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.json':'application/json','.woff2':'font/woff2','.ogg':'audio/ogg'};
const sv=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const b=await chromium.launch({executablePath:await c.executablePath(),args:[...c.args.filter(a=>!/single-process|headless/.test(a)),'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'],headless:true});
const g=await b.newPage({viewport:{width:+(process.env.W||1000),height:+(process.env.H||460)}});g.on('console',m=>{const t=m.text();if(!/GPU stall|swiftshader|favicon|404/i.test(t))console.log('>',t.slice(0,1500))});g.on('pageerror',e=>console.log('ERR',e.stack.slice(0,900)));
g.on('response',r=>{if(r.status()===404&&!/favicon/.test(r.url()))console.log('404',r.url())});
if(process.env.LS)await g.addInitScript(o=>{if(!localStorage.getItem('tst')){localStorage.setItem('tst','1');for(const k in o)localStorage.setItem(k,typeof o[k]==='string'?o[k]:JSON.stringify(o[k]))}},JSON.parse(process.env.LS));
await g.goto(`http://localhost:${sv.address().port}/index.html?${process.env.Q||'dbg&step&q=med'}`);await g.waitForFunction('window.ready',null,{timeout:240000});
const snap=n=>g.screenshot({path:`/home/user/tools/s_${n}.jpg`,type:'jpeg',quality:86});
try{await (await import(path.resolve(process.argv[2]))).default(g,snap)}catch(e){console.log('FAIL',e.message.slice(0,1500))}await b.close();sv.close();
