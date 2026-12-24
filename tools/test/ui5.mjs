export default async(g,snap)=>{const e=(f,a)=>g.evaluate(f,a),w=ms=>new Promise(r=>setTimeout(r,ms));g.on('pageerror',x=>console.log('ERR',x.message,(x.stack||'').split('\n')[1]));
await w(500);await snap('u0');await e(()=>document.querySelector('.nb').click());await w(300);await snap('u1');
await e(()=>{document.querySelector('.ch3 button').click();document.querySelector('.nm .go').click()});await w(300);await snap('u2');
await e(()=>{V.begin();document.getElementById('help').style.display='none';V.run(3);V.draw()});await w(1500);await e(()=>V.draw());await snap('u3');
console.log(await e(()=>JSON.stringify([V.st.name,V.st.q,V.st.set.day,V.S.q,document.getElementById('kt').innerText,document.getElementById('kt').getBoundingClientRect().toJSON()])));
await e(()=>{const b=document.getElementById('kt');V.enter&&0;b.click()});await w(200);await snap('u4');
await e(()=>{V.panelx;document.querySelector('#pan header button').click();V.beginKaam('b1');V.run(2);V.closeChoose();V.draw()});await w(300);await snap('u5');
await e(()=>{document.getElementById('bs').click();[...document.querySelectorAll('.tabs button')][4].click()});await w(200);await snap('u6');
await e(()=>{document.querySelector('#pan header button').click();document.getElementById('clk').click()});await w(200);await snap('u7')}
