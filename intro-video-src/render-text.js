const { chromium } = require('playwright');
(async()=>{const lang=process.argv[2];const fs=require('fs');fs.mkdirSync('txt_'+lang,{recursive:true});fs.mkdirSync('end_'+lang,{recursive:true});
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8780/ui5.html?lang='+lang+'&only=text');await p.waitForFunction('window.ready===true',{timeout:180000});
const N=1350;for(let i=0;i<N;i++){await p.evaluate(t=>window.renderBlur(t,1/60),i/60);await p.screenshot({path:`txt_${lang}/o${String(i).padStart(5,'0')}.png`,omitBackground:true});}
const q=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});await q.goto('http://localhost:8780/caps.html?lang='+lang);await q.waitForFunction('window.ready===true');
for(let i=0;i<N;i++){await q.evaluate(t=>window.renderAt(t),i/60);await q.screenshot({path:`end_${lang}/o${String(i).padStart(5,'0')}.png`,omitBackground:true});}
console.log('DONE');await b.close();})();
