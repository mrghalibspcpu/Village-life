export default async(g,snap)=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),e=(f,a)=>g.evaluate(f,a);await w(15000);
console.log(await e(()=>[typeof V,document.getElementById('load')&&document.getElementById('load').hidden,document.getElementById('title').hidden,[...document.querySelectorAll('#title button')].map(b=>b.innerText).join('/')].join('|')));
await e(()=>{window.fc=0;const f=()=>{fc++;requestAnimationFrame(f)};f();[...document.querySelectorAll('#title button')].find(b=>/chalein/.test(b.innerText)).click()});await w(20000);
console.log(await e(()=>[fc,document.getElementById('hud').hidden,document.getElementById('kto').innerText,document.getElementById('gt').innerText,document.getElementById('act').innerText].join('|')));
await e(()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',key:'w'})));await w(15000);
console.log(await e(()=>[fc,document.getElementById('kto').innerText,document.getElementById('gt').innerText,document.getElementById('act').innerText,(localStorage.vl||'').length].join('|')))}
