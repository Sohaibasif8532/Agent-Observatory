const fs=require('fs'), path=require('path'), assert=require('assert/strict')
const {execFileSync}=require('child_process')
const ff=(...args)=>execFileSync('ffmpeg',['-loglevel','error','-y',...args])
const url=file=>require('url').pathToFileURL(path.resolve(file)).href
async function main(){
 fs.mkdirSync('build',{recursive:true})
 const chrome=(await import('@sparticuz/chromium')).default
 const browser=await require('playwright').chromium.launch({executablePath:await chrome.executablePath(),args:chrome.args})
 try{
 const app=await browser.newPage({viewport:{width:1300,height:900},deviceScaleFactor:2})
 await app.goto(url(process.env.APP||'../../index.html'))
 for(const [control,amount] of [['unguarded',800],['guarded',0],['recover',40]]){
   await app.click('#'+control)
   assert.equal(await app.innerText('#selected'),'$'+amount)
   if(control==='guarded')await app.locator('#recover').screenshot({path:'build/button.png'})
 }
 const [download]=await Promise.all([app.waitForEvent('download'),app.click('#export')])
 const data=JSON.parse(fs.readFileSync(await download.path()))
 const {baseline,result}=data
 assert.deepEqual([baseline.expected,baseline.excess,baseline.transactions,result.transactions],[40,760,2,1])
 assert(result.events.some(e=>e.title==='Corrected retry blocked'))
 assert(baseline.events.some(e=>e.detail.includes('amount: $400')))
 await app.close()
 require('esbuild').buildSync({entryPoints:['scene.jsx'],bundle:true,outfile:'build/main.js',define:{'process.env.NODE_ENV':'"production"',DATA:JSON.stringify(data)}})
 fs.writeFileSync('build/index.html','<body style="margin:0"><main></main><script src="main.js"></script>')
 const preview=process.argv.includes('--preview')
 const jobs=['failure','policy','recovery']
 await Promise.all(jobs.map(async (name,index)=>{
  const page=await browser.newPage({viewport:{width:880,height:420},deviceScaleFactor:preview?1:2})
  page.on('pageerror',console.error)
  await page.goto(url('build/index.html')+'?'+index)
  await page.waitForSelector('svg')
  await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
  const dir='build/'+name
  fs.mkdirSync(dir,{recursive:true})
  for(let i=0;i<192;i++){
   if(preview&&![0,32,64,90,115,155,185].includes(i))continue
   const dest=dir+'/'+String(i).padStart(3,'0')+'.png'
   await page.evaluate(f=>new Promise(resolve=>{window.player.seekTo(f);requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))}),i)
   await page.screenshot({path:dest})
  }
  await page.close()
  if(preview)return
  ff('-framerate','24','-i',dir+'/%03d.png','-c:v','libx264','-crf','14','-pix_fmt','yuv420p',dir+'.mp4')
  ff('-framerate','24','-i',dir+'/%03d.png','-filter_complex','fps=12,scale=880:420:flags=lanczos,split[x][y];[x]palettegen[p];[y][p]paletteuse=dither=none','-loop','0','../'+name+'.gif')
  console.log(name,fs.statSync('../'+name+'.gif').size)
 }))
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})
