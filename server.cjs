const fs=require('node:fs'),z=require('node:zlib'),path=require('node:path'),http=require('node:http')
const root=path.resolve(process.env.CUBEGM||'../Handheld-Arcade/cubegm')
const read=name=>fs.readFileSync(path.join(root,name))
const assets=new Map(),frames={}
function asset(name,data,type='image/png'){assets.set('/'+name,[type,data])}
function uint(n){const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(type,data){const body=Buffer.concat([Buffer.from(type),data]);return Buffer.concat([uint(data.length),body,uint(z.crc32(body))])}
function image(name,raw,w,h,depth=4){
 const p=Buffer.alloc((4*w+1)*h)
 for(let y=0,i=0;y<h;y++)for(let x=0,j=y*(4*w+1)+1;x<w;x++,j+=4,i+=depth){
  if(depth===4){p[j]=raw[i+2];p[j+1]=raw[i+1];p[j+2]=raw[i];p[j+3]=raw[i+3]}
  else{const v=raw.readUInt16LE(i);p[j]=(v>>11)*255/31;p[j+1]=(v>>5&63)*255/63;p[j+2]=(v&31)*255/31;p[j+3]=255}
 }
 asset(name,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([uint(w),uint(h),Buffer.from([8,6,0,0,0])])),chunk('IDAT',z.deflateSync(p,{level:1})),chunk('IEND',Buffer.alloc(0))]))
}
for(const group of ['UI_Res','resource','ui_en']){
 const b=read(group+'.cpd')
 for(let i=0;i<b.readUInt32LE(b.length-6);){
  const n=i+30+b.readUInt16LE(i+26),start=n+b.readUInt16LE(i+28),end=start+b.readUInt32LE(i+18)
  const raw=z.inflateRawSync(b.subarray(start,end))
  if(z.crc32(raw)!==b.readUInt32LE(i+14))throw Error('Bad CRC '+group)
  const name=group==='ui_en'?'pause':b.toString('ascii',i+30,n).split('.')[0]
  i=end
  if(group==='UI_Res'&&raw.length===854*480*4)image(name,raw,854,480)
  if(name==='TitleFrame')image(name,raw,226,73)
  if(name==='load_bg')image(name,raw,854,480,2)
  if(['menu','pause','search'].includes(name)&&raw.length>100000){
   frames[name]=[]
   for(let k=0;k<raw.readUInt32LE();k+=16){
    const [x,y,r,d]=[8,10,12,14].map(o=>raw.readUInt16LE(k+o))
    frames[name].push({x,y,w:r-x,h:d-y})
    image(name+k/16,raw.subarray(raw.readUInt32LE(k)),r-x,d-y,2)
   }
  }
 }
}
for(const name of ['Title_Game','Title_Media','Title_Setting','Footer_Menu','Footer_GameList','Footer_SearchNor','Footer_Favorite','Footer_History','Movie','Music','Photo','E-Book','VersionNumber','KeyMapp','Factry','Screen','Language']){
 const a=read('language/'+name+'.raw')
 const w=name.startsWith('Title')?192:name.startsWith('Footer')?854:name==='Screen'?640:a.length===960000?240:320
 image(name,a,w,name==='VersionNumber'?21:40)
}
for(const n of ['Browsing','FlyIn_H','FlyIn_V','SelectGame','PageBack','PopUp'])asset(n,read(n+'.wav'),'audio/wav')
const games=[],covers=[]
for(const line of read('allfiles.lst').toString().split(/\r?\n/)){
 const [file,title]=line.split('|'),[sys,rom]=file.split('/')
 if(!title||!rom||!/^\w+$/.test(sys))continue
 const id=games.length
 games.push({id,sys,title})
 covers.push(path.resolve(process.env.ART_ROOT||'..',sys,'images',path.parse(rom).name+'.png'))
}
asset('data',JSON.stringify({games,frames}),'application/json')

const frogRoot=path.resolve(__dirname,'../TreeFrogUI-SF3000HD-NoHDMI/SD-Root/frogui')
const library=path.resolve(__dirname,'../Curated-8GB/Library/roms')
const folders={snes:'Super Nintendo',MD:'Mega Drive',cps1:'Capcom CPS-1',cps2:'Capcom CPS-2',m2k:'Arcade',nes:'Nintendo',gb:'Game Boy',gbc:'Game Boy Color',gba:'Game Boy Advance',gg:'Game Gear',SMS:'Master System',ngpc:'Neo Geo Pocket Color',a26:'Atari 2600'}
const groups=[],titles=[]
function optional(name,file,type){
 if(fs.existsSync(file))asset(name,fs.readFileSync(file),type)
}
optional('boot.png',path.resolve(__dirname,'../Scarlett-Intro/avacado-labs/preview.png'))
optional('pocket.ttf',path.join(frogRoot,'fonts/GamePocket-Regular-ZeroKern.ttf'),'font/ttf')
for(const [sys,label] of Object.entries({...folders,FAVORITE:'Favorites',HISTORY:'Recents',options:'Settings'})){
 const key=({MD:'sega',SMS:'sega',gbc:'gb',FAVORITE:'favourites',HISTORY:'recents',options:'settings'})[sys]||sys
 const pack=path.join(frogRoot,'icon-packs/Pixel_by_Jeltron',key+'.png')
 const icon=fs.existsSync(pack)?pack:path.join(frogRoot,'system-icons',sys+'.png')
 optional('icon/'+sys,icon)
 optional('wall/'+sys,path.join(frogRoot,key+'.jpg'),'image/jpeg')
 const folder=path.join(library,sys)
 const files=fs.existsSync(folder)?fs.readdirSync(folder,{withFileTypes:true}).filter(f=>f.isFile()&&!f.name.startsWith('.')):[]
 if(!files.length&&folders[sys])continue
 groups.push({sys,label,count:files.length,icon:fs.existsSync(icon)})
 for(const file of files){
  const title=path.parse(file.name).name
  const id=covers.push(path.join(folder,'.res',title+'.png'))-1
  titles.push({id,sys,title})
 }
}
for(const file of ['cabinet.png','systems.png'])optional(file,path.resolve(__dirname,'../Scarlett-Intro',file))
optional('pixel.ttf',path.join(frogRoot,'fonts/monogram.ttf'),'font/ttf')
const cabinetReady=assets.has('/cabinet.png')&&assets.has('/systems.png')
asset('frog',JSON.stringify({groups,titles,cabinetReady}),'application/json')
const port=Number(process.env.PORT||3038)
http.createServer((req,res)=>{
 const url=req.url.split('?')[0]
 if(url==='/intro.mp4'){
  const file=path.resolve(__dirname,'../Scarlett-Intro/SD-Intro2/intro.mp4')
  if(!fs.existsSync(file)){res.writeHead(404);return res.end()}
  const size=fs.statSync(file).size
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
  const start=range?Number(range[1]):0,end=Math.min(size-1,Number(range?.[2]||size-1))
  if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}
  const headers={'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':end-start+1,'Cross-Origin-Resource-Policy':'same-origin'}
  if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size
  res.writeHead(range?206:200,headers)
  if(req.method==='HEAD')return res.end()
  return fs.createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res)
 }
 let result=assets.get(url)
 if(['/', '/app.js','/style.css'].includes(url))result=[url==='/'?'text/html; charset=utf-8':url.endsWith('js')?'text/javascript':'text/css',fs.readFileSync(path.join(__dirname,url==='/'?'index.html':url))]
 if(/^\/cover\/\d+$/.test(url)){
  const file=covers[Number(url.slice(7))]
  if(file&&fs.existsSync(file))result=['image/png',fs.readFileSync(file)]
 }
 if(!result){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':result[0],'Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff'})
 res.end(result[1])
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+' •',games.length,'titles'))
