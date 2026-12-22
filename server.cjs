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
http.createServer((req,res)=>{
 const url=req.url
 let result=assets.get(url)
 if(['/', '/app.js','/style.css'].includes(url))result=[url==='/'?'text/html; charset=utf-8':url.endsWith('js')?'text/javascript':'text/css',fs.readFileSync(path.join(__dirname,url==='/'?'index.html':url))]
 if(/^\/cover\/\d+$/.test(url)){
  const file=covers[Number(url.slice(7))]
  if(file&&fs.existsSync(file))result=['image/png',fs.readFileSync(file)]
 }
 if(!result){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':result[0],'Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff'})
 res.end(result[1])
}).listen(3038,'127.0.0.1',()=>console.log('http://127.0.0.1:3038 •',games.length,'titles'))
