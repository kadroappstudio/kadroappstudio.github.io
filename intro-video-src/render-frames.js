const { chromium } = require('playwright');
(async()=>{const W=+process.argv[2],K=+process.argv[3];
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8780/ui5.html?lang=en&text=0');await p.waitForFunction('window.ready===true',{timeout:120000});
const N=1350;for(let i=W;i<N;i+=K){await p.evaluate(t=>window.renderBlur(t,1/60),i/60);await p.screenshot({path:`fin/f${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:93});if(i%120<K)console.log(i);}
console.log('DONE');await b.close();})();
