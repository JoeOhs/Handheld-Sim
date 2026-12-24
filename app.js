const {games:stockGames,frames}=await (await fetch('/data')).json()
const menuData=await fetch('/frog')
const {groups,titles,cabinetReady}=menuData.ok?await menuData.json():{groups:[],titles:[]}
const frog=!new URLSearchParams(location.search).has('stock')&&titles.length>0
const cabinet=frog&&cabinetReady&&!new URLSearchParams(location.search).has('frog')
const games=frog?titles:stockGames
const $=s=>document.querySelector(s),screen=$('#display')
const systems=frog?groups.map(g=>g.sys):'AllEMU MAME PS1 FC SFC MD GB GBC GBA PCE ATARI SMS GG NGPC SWC FAVORITE HISTORY DOWNLOAD'.split(' ')
const media=['Movie','Music','Photo','E-Book']
const settings=['SetVolume','SetLight','SetLanguage','SetScreen','SetKeyMap','SetFacRest']
const keys=['123456','7890 ','ABCDEF','GHIJKL','MNOPQR','STUV!','WXYZ<']
const wrap=(v,n)=>(v+n)%n
const storeKey=frog?'frogPrefs':'sf3000'
const stored=JSON.parse(localStorage[storeKey]||'{}')
const prefs={volume:49,light:75,scale:0,fav:[],recent:[],...stored}
const persist=()=>localStorage[storeKey]=JSON.stringify(prefs)
let page=0,indices=[0,0,0],mode='home',pos=0,query='',row=0,col=0,focus=false,choice=0,sound=true
let all=[],list=[],current,markup='',notice='',timer
const system=()=>cabinet&&shelf&&mode!=='home'?shelf:systems[indices[0]]
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function image(n,x=0,y=0,w,h){
 markup+='<image href="/'+n+'" x="'+x+'" y="'+y+'" '+(w?'width="'+w+'" height="'+h+'"':'')+'/>'
}
function text(s,x,y,size=21,color='white',anchor='start'){
 markup+='<text font-family="Arial" font-weight="bold" x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'" fill="'+color+'">'+escape(s)+'</text>'
}
function rect(x,y,w,h,fill){markup+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="'+fill+'"/>'}
function frame(name,i){const f=frames[name][i];image(name+i,f.x,f.y)}
function header(){
 rect(780,10,49,19,'#eee');rect(828,15,5,9,'#ccc')
 for(let i=0;i<4;i++)rect(783+i*11,12,10,15,'#57d976')
}
function home(){
 const i=indices[page]
 if(page===0){
  image(system());image('TitleFrame',16,4);image('Title_Game',33,20)
  systems.forEach((_,j)=>rect(20,96+j*18,j===i?8:4,j===i?8:4,j===i?'white':'#b4d6ee99'))
 }else if(page===1){
  image(media[i]+'Bg');image('Title_Media',33,20)
  media.forEach((n,j)=>image(n,176,122+j*64))
 }else{
  image(settings[i]);image('Title_Setting',33,20);image('VersionNumber',255,30)
  ;[prefs.volume,prefs.light].forEach((n,j)=>rect(j===i?172:155,137+j*48,n*1.94,11,j===i?'#ffce32':'#99d6f0'))
  image('Language',151,218)
  text(prefs.scale?'Scaling up':'Full screen',200,295,26)
  image('KeyMapp',151,314);image('Factry',151,362)
 }
 image('Footer_Menu',0,440);header()
}
function library(){
 const searching=mode==='search'
 frame(searching?'search':'menu',0)
 text(system()==='AllEMU'?'ALL':system(),129,50,system().length>7?23:30,'white','middle')
 header()
 text(list.length?(Math.floor(pos/10)+1)+' / '+Math.ceil(list.length/10):'0 / 0',835,57,18,'white','end')
 if(searching){
  text(query,300,59)
  if(!focus)frame('search',1+keys.slice(0,row).join('').length+col)
 }else if(list.length){
  text(list[pos].sys,186,280,30,'#7599bb','middle')
  image('cover/'+list[pos].id,26,154,320,240)
 }
 if(!list.length)text('No games',405,170)
 else{
  const start=list.length<=10?0:wrap(pos-9,list.length)
  if(!searching||focus)frame('menu',list.length<=10?pos+1:10)
  for(let j=0;j<Math.min(10,list.length);j++){
   const n=wrap(start+j,list.length),game=list[n]
   const label=(n+1)+'. '+game.title
   text(label.length>39?label.slice(0,38)+'…':label,414,117+j*34,19,n===pos?'#84ecff':'white')
   if(prefs.fav.includes(game.id))text('★',834,117+j*34,18,'gold','middle')
  }
 }
 image('Footer_GameList',0,440)
 if(searching&&!focus){rect(0,441,854,39,'#214864');text('✥ CHOOSE       Ⓐ INPUT       Ⓑ RETURN       Ⓧ FAVORITE       Ⓨ ERASE',427,469,22,'white','middle')}
}
function frogMenu(){
 const g=cabinet&&mode==='list'?(shelf==='slots'?{sys:'recents',label:'Saved states'}:groups.find(v=>v.sys===shelf)||groups[indices[0]]):groups[indices[0]]
 const homePage=mode==='home',config=mode==='options'
 const entries=homePage?groups:config?['Volume','Brightness','Display mode','Return']:list
 const cursor=homePage?indices[0]:config?indices[2]:pos
 const first=Math.max(0,Math.min(cursor-3,entries.length-7))
 const red='#e83e48'
 markup+='<g class="frog"><image href="/wall/'+(g.sys==='recents'?'HISTORY':g.sys)+'" width="854" height="480" preserveAspectRatio="xMidYMid slice"/>'
 rect(0,0,854,480,'#08081755')
 rect(0,0,854,59,'#0b0d17ed');rect(0,57,854,3,red)
 text(homePage?'TreeFrogUI':config?'Settings':g.label,25,39,30)
 text((entries.length?cursor+1:0)+' / '+entries.length,740,37,20,'#eceef7','end')
 header()
 rect(15,74,442,348,'#090b17d9')
 for(let i=first;i<Math.min(first+7,entries.length);i++){
  const item=entries[i],y=82+(i-first)*48
  if(cursor===i)markup+='<rect x="22" y="'+y+'" width="427" height="44" rx="21" fill="'+red+'"/>'
  if(homePage){
   if(item.icon)image('icon/'+item.sys,36,y+5,48,34)
   else text(item.sys==='options'?'SET':'REC',60,y+29,15,'white','middle')
   text(item.label,98,y+30,23)
   if(item.count)text(item.count,428,y+29,17,'#eee','end')
  }else if(config){
   text(item,45,y+30,22)
   text([prefs.volume+'%',prefs.light+'%',prefs.scale?'Scale':'Full',''][i],420,y+30,21,'white','end')
  }else{
   let label=item.title.replace(/ \([^)]*\)/g,'')
   text(label.length>27?label.slice(0,26)+'…':label,41,y+30,21)
   if(prefs.fav.includes(item.id))text('♥',415,y+30,20,'#ffd580')
  }
 }
 if(!entries.length)text(g.sys==='recents'?'No preview saves yet':'No games yet',49,130,24)
 if(!homePage&&!config&&entries.length){
  rect(475,116,354,274,'#080b15df')
  image('cover/'+list[pos].id,492,133,320,240)
 }
 rect(0,437,854,43,'#0b0d17f5')
 text(homePage?'L / R   Page         START   Settings':config?'Left / Right   Adjust':g.sys==='recents'?'X   Remove slot        Y   Search':'X   Favorite        Y   Search',23,466,19)
 text(homePage?'A   Open':'B   Back       A   Select',826,466,20,'white','end')
 markup+='</g>'
}

// The cabinet is an alternate launcher for the same curated browser library.
const deck=$('#deck'),lever=$('#lever'),skin=$('#skin')
skin.value=cabinet?'cabinet':frog?'frog':'stock'
skin.options[0].disabled=!cabinetReady
skin.onchange=()=>{location.search=skin.value==='cabinet'?'':'?'+skin.value}
const surfaces=['snes','MD','cps1','cps2','m2k','nes','gb','gbc','gba','gg','SMS','ngpc','a26']
const carts=groups.filter(g=>g.count)
const quick=['Back to cabinet','Favorites','Saved states','Recent games','Settings']
let level=0,quickIndex=0,fromSlots=false
prefs.slots??=[]
function slots(){
 return prefs.slots.map(id=>games.find(g=>g.id===id)).filter(Boolean)
}
const center=(s,y,size=30,color='#fff5d6')=>text(s,427,y,size,color,'middle')
function sprite(id,x,y,w,h=w){
 const col=id%4,row=Math.floor(id/4)
 markup+='<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+(col*100)+' '+(row*100)+' 100 100" preserveAspectRatio="none" overflow="hidden"><image href="/systems.png" width="400" height="400"/></svg>'
}
function cabinetHome(){
 image('cabinet.png',0,0,854,480)
 markup+='<g class="pixel">'
 const g=groups[indices[0]]
 if(mode==='quick'){
  rect(252,86,350,252,'#0c0626f2')
  center('QUICK MENU',126,42,'#54faff')
  quick.forEach((name,i)=>{
   if(i===quickIndex)rect(272,141+i*37,310,34,'#ac1869')
   center(name.toUpperCase(),167+i*37,30,i===quickIndex?'#fffbbb':'white')
  })
 }else{
  const id=level===-1?15:level===1?13:level===2?14:surfaces.indexOf(g.sys)
  const label=level===-1?'SETTINGS':level===1?'FAVORITES':level===2?'SAVED STATES':g.label.toUpperCase()
  const count=level===1?prefs.fav.length:level===2?slots().length:g.count
  const hint=level===-1?'A  OPEN':level===2?count+' PREVIEW SLOTS':count+' GAME'+(count===1?'':'S')
  markup+='<g class="channel">'
  center(label,141,Math.min(63,930/label.length))
  const wide=[0,1,5,8,9,10,11,12].includes(id)
  sprite(id,wide?276:353,wide?128:146,wide?302:148,wide?168:148)
  center(hint,321,39,'#ffdc55')
  markup+='</g>'
  for(const [x,flip,key] of [[171,1,'Left'],[683,-1,'Right']]){
   markup+='<g data-nav="'+key+'" transform="translate('+x+' 206) scale('+flip+' 1)"><rect x="-36" y="-50" width="72" height="100" fill="transparent"/><path fill="#35faff" d="M10 -18H2V-12H-5V-6H-12V6H-5V12H2V18H10V8H4V3H-2V-3H4V-8H10Z"/></g>'
  }
  if(level>-1){
   sprite(level===0?15:level===2?13:0,414,82,26)
   markup+='<path d="M417 78l10 -7 10 7" stroke="#57faff" stroke-width="4" fill="none"/>'
  }
  if(level<2){
   if(level===0){sprite(13,365,324,30);sprite(14,460,324,30)}
   else sprite(level===1?14:0,452,324,30)
   markup+='<path d="M416 337l11 8 11 -8" stroke="#57faff" stroke-width="5" fill="none"/>'
  }
  for(const [x,y,w,h,key] of [[374,65,106,44,'U'],[342,322,170,35,'D'],[236,111,382,210,'A']])
   markup+='<rect data-nav="'+key+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="transparent"/>'
 }
 markup+='</g>'
}
const pageSize=7
const initial=g=>g.title.trim()[0]?.toUpperCase().match(/[A-Z]/)?.[0]||'#'
function jumpLetter(direction){
 const starts=list.flatMap((g,i)=>!i||initial(g)!==initial(list[i-1])?[i]:[])
 const group=starts.findLastIndex(i=>i<=pos)
 pos=starts[wrap(group+direction,starts.length)]
}
let artworkTimer
function artworkPanel(game){
 const id=surfaces.indexOf(game.sys)
 rect(494,134,211,163,'#54faff')
 rect(496,136,207,159,'#090522')
 markup+='<g id="art-fallback" visibility="hidden">'
 if(id>=0)sprite(id,541,154,117,86)
 text('NO PREVIEW',600,268,24,'#ffdf56','middle')
 markup+='</g><g id="artwork"></g>'
 markup+='<path d="M493 153V133H513 M686 133H706V153 M493 276V296H513 M686 296H706V276" stroke="#ff47b6" stroke-width="4" fill="none"/>'
}
function scheduleArtwork(){
 clearTimeout(artworkTimer)
 const panel=screen.querySelector('#artwork')
 if(!panel)return
 const game=list[pos]
 const fallback=screen.querySelector('#art-fallback')
 artworkTimer=setTimeout(()=>{
  const cover=document.createElementNS('http://www.w3.org/2000/svg','image')
  for(const [name,value] of Object.entries({x:498,y:138,width:203,height:155,preserveAspectRatio:'xMidYMid meet','aria-label':game.title}))
   cover.setAttribute(name,value)
  cover.onerror=()=>{
   cover.remove()
   fallback.setAttribute('visibility','visible')
  }
  panel.append(cover)
  cover.setAttribute('href','/cover/'+game.id)
 },180)
}
function cabinetLibrary(){
 const settingsOpen=mode==='options',search=mode==='search',typing=search&&!focus
 const label=settingsOpen?'Settings':search?'Find: '+(query||'_'):shelf==='slots'?'Saved states':groups.find(g=>g.sys===shelf)?.label||shelf
 image('cabinet.png',0,0,854,480)
 markup+='<g class="pixel library">'
 rect(128,82,598,264,'#0b0424e8')
 text(label.toUpperCase(),151,111,label.length>23?24:32,'#59ffff')
 rect(148,119,557,2,'#ff47b6')
 if(settingsOpen){
  const values=[prefs.volume+'%',prefs.light+'%',prefs.scale?'Scale':'Full','']
  ;['Volume','Brightness','Display mode','Return'].forEach((name,i)=>{
   const y=159+i*41
   if(i===indices[2])rect(149,y-26,554,36,'#a41463')
   text(name,170,y,32);text(values[i],681,y,32,'#ffdf56','end')
  })
  center('LEFT / RIGHT  ADJUST     B  BACK',336,22,'#54faff')
 }else{
  text((list.length?pos+1:0)+' / '+list.length,699,110,26,'#ffdf56','end')
  if(typing){
   keys.forEach((line,r)=>[...line].forEach((key,c)=>{
    const x=158+c*32,y=145+r*26
    if(typing&&r===row&&c===col)rect(x-13,y-19,27,24,'#bd1968')
    text(key===' '?'_':key,x,y,25,typing?'white':'#998bb2','middle')
   }))
  }
  const left=typing?350:149,right=typing?690:468
  const first=Math.max(0,Math.min(pos-3,list.length-pageSize))
  if(!typing&&list.length)artworkPanel(list[pos])
  if(!list.length)text(search?'No matches':'No games yet',left+22,223,29,'#ffdf56')
  list.slice(first,first+pageSize).forEach((game,i)=>{
   const n=first+i,y=145+i*26,active=n===pos
   if(active){
    rect(left,y-20,right-left,25,typing?'#382251':'#aa1264')
    rect(left,y-20,5,25,'#ffdf56')
   }
   const title=game.title
   markup+='<g><title>'+escape(title)+'</title>'
   const favorite=prefs.fav.includes(game.id)
   markup+='<g data-fit="'+(right-left-(favorite?38:20))+'">'
   text(title,left+10,y,24,active?'#fff6a6':'#fff')
   markup+='</g>'
   if(favorite)text('♥',right-8,y,18,'#ffdc55','end')
   markup+='<rect data-game="'+n+'" x="'+left+'" y="'+(y-20)+'" width="'+(right-left)+'" height="25" fill="transparent" cursor="pointer"/></g>'
  })
  if(list.length>pageSize){
   rect(right+9,125,5,181,'#49345e')
   rect(right+9,125+155*pos/(list.length-1),5,26,'#54faff')
  }
  center(search?'START  SWITCH     Y  ERASE     B  EXIT':'LEFT/RIGHT  PAGE    L/R  LETTER    L2/R2  50',336,21,'#54faff')
 }
 markup+='</g>'
}
function cabinetInput(k,dx,dy,lr){
 if(k==='Select')k='Start'
 if(mode==='home'&&k==='X'){level=1;return}
 if(mode==='home'&&k==='Y'){
  openShelf(groups[indices[0]].sys)
  mode='search';filter('');focus=false;row=col=0;return
 }
 if(mode==='quick'){
  quickIndex=wrap(quickIndex+dy+dx,quick.length)
  if(k==='B'||k==='Start'){mode='home';return}
  if(k!=='A')return
  mode='home'
  if(!quickIndex){level=0;return}
  if(quickIndex===3){openShelf('HISTORY');return}
  level=quickIndex===4?-1:quickIndex
 }else{
  if(dx||lr){level=0;indices[0]=wrap(indices[0]+dx+lr,carts.length)}
  if(dy)level=Math.max(-1,Math.min(2,level+dy))
  if(k==='B')level=0
  if(k==='Start'){mode='quick';quickIndex=0;return}
  if(k!=='A')return
 }
 if(level===-1){indices[2]=0;mode='options'}
 else openShelf(level===1?'FAVORITE':level===2?'slots':groups[indices[0]].sys)
}
let shelf=''
function openShelf(key){
 shelf=key;query='';mode='list';refresh()
}
function feedback(k){
 const angle={Left:-31,Right:31,L:-31,R:31,U:-3,D:3}[k]
 if(angle){
  const height=k==='U'?1.17:k==='D'?.67:1
  lever.getAnimations().forEach(a=>a.cancel())
  lever.animate([{transform:'none'},{transform:'rotate('+angle+'deg) scaleY('+height+')',offset:.29},{transform:'rotate('+angle+'deg) scaleY('+height+')',offset:.48},{transform:'rotate('+(-angle*.12)+'deg) scaleY('+(2-height)+')',offset:.82},{transform:'none'}],{duration:370,easing:'ease-out'})
 }
 const target=deck.querySelector('[data-nav="'+k+'"]')
 if(target)target.animate([{background:'#fff9',transform:'translateY(12%)'},{background:'transparent',transform:'none'}],{duration:220})
}
for(const [key,x,y] of [['A',81.2,92.3],['B',85.8,87.2],['Y',79.8,82.6],['X',75.1,87.4],['Start',54.3,88],['Select',45.9,88]]){
 const b=document.createElement('button')
 b.dataset.nav=key;b.setAttribute('aria-label','Arcade '+key)
 b.style.left=(x-3)+'%';b.style.top=(y-3.2)+'%';deck.append(b)
}
for(const node of [screen,deck])node.addEventListener('click',event=>{
 if(event.target.dataset.game!==undefined){
  const n=Number(event.target.dataset.game)
  if(n===pos&&(mode==='list'||focus))act('A')
  else{pos=n;focus=true;render()}
  return
 }
 const key=event.target.closest('[data-nav]')?.dataset.nav
 if(key)act(key)
})
screen.addEventListener('wheel',event=>{
 if(!cabinet||!(mode==='list'||mode==='search'&&focus)||!event.deltaY)return
 event.preventDefault()
 act(event.deltaY>0?'D':'U')
},{passive:false})
lever.onpointerdown=e=>{lever.setPointerCapture(e.pointerId);lever.origin=[e.clientX,e.clientY]}
lever.onpointerup=e=>{
 if(!lever.origin)return
 const x=e.clientX-lever.origin[0],y=e.clientY-lever.origin[1]
 lever.origin=null
 act(Math.abs(y)>Math.abs(x)?y<0?'U':'D':x<0?'Left':'Right')
}

function render(){
 markup=''
 deck.hidden=!cabinet||!['home','quick','list','search','options'].includes(mode)
 if(!deck.hidden&&['home','quick'].includes(mode))cabinetHome()
 else if(!deck.hidden)cabinetLibrary()
 else if(frog&&['home','list','options'].includes(mode))frogMenu()
 else if(mode==='home')home()
 else if(['list','search'].includes(mode))library()
 else if(cabinet&&mode==='pause'){
  rect(0,0,854,480,'#100828')
  markup+='<g class="pixel">'
  center('PREVIEW PAUSED',90,51,'#55ffff')
  ;['Resume','Quit to list','Save preview slot'].forEach((v,i)=>{
   if(i===choice)rect(202,139+64*i,450,58,'#a11062')
   center(v.toUpperCase(),182+64*i,43)
  })
  center('Stores the selected title only',405,29)
  markup+='</g>'
 }
 else if(mode==='pause'){frame('pause',0);frame('pause',choice+1)}
 else if(mode==='loading')image('load_bg')
 else if(mode==='keymap')image('KeyMapping')
 else if(mode==='preview'){
  rect(0,0,854,480,'#101820');image('cover/'+current.id,267,58,320,240)
  text(current.title.slice(0,48),427,345,25,'white','middle')
  text(cabinet&&notice==='Preview saved'?'Preview saved  •  B to return':'Preview only  •  START for menu  •  B to return',427,412,20,'#9de4fb','middle')
 }else{
  home();rect(0,0,854,480,'#000a');rect(117,154,620,170,'#15334d')
  text(mode==='reset'?'Reset simulator preferences and history?':notice,427,228,24,'white','middle')
  text(mode==='reset'?'A Confirm     B Cancel':'B Return',427,284,20,'#8ee6ff','middle')
 }
 screen.innerHTML=markup
 if(cabinet){
  scheduleArtwork()
  for(const group of screen.querySelectorAll('[data-fit]')){
   const line=group.firstElementChild, width=Number(group.dataset.fit)
   if(line.getComputedTextLength()<=width)continue
   const title=line.textContent
   let lo=0,hi=title.length
   while(hi-lo>1){
    const mid=(lo+hi)>>1
    if(line.getSubStringLength(0,mid)<=width-24)lo=mid
    else hi=mid
   }
   line.textContent=title.slice(0,lo)+'...'
  }
 }
 screen.style.filter='brightness('+(0.4+prefs.light*.008)+')'
 $('#status').textContent=mode==='search'?'Type to filter · Tab switches keyboard and results · Enter confirms':mode==='pause'?'Pause menu preview · Save and load unavailable':mode==='home'&&!page?(frog?groups[indices[0]].label:system())+'  ·  '+(indices[0]+1)+' / '+systems.length:''
 if(cabinet){
  if(mode==='list')$('#status').textContent=(list[pos]?.title||'Empty')+'  ·  A Open   ·  X '+(shelf==='slots'?'Remove':'Favorite')+'   ·  Y Search   ·  B Back'
  if(mode==='home')$('#status').textContent='← → Systems   ·   ↑ Settings   ·   ↓ Favorites   ·   ↓ ↓ Saved states   ·   Start Quick menu'
  if(mode==='pause')$('#status').textContent='Simulator slots remember a game title, not emulator progress'
 }
}
function refresh(){
 const s=system()
 all=s==='slots'?slots():s==='AllEMU'?games:s==='FAVORITE'?prefs.fav.map(id=>games.find(g=>g.id===id)).filter(Boolean):s==='HISTORY'?prefs.recent.map(id=>games.find(g=>g.id===id)).filter(Boolean):games.filter(g=>g.sys===({PS1:'PS',SWC:'WSC'}[s]||s))
 if(cabinet&&!['slots','HISTORY','FAVORITE'].includes(s))all.sort((a,b)=>initial(a).localeCompare(initial(b))||a.title.localeCompare(b.title,undefined,{numeric:true}))
 list=all;pos=0
}
function filter(q){
 query=q.slice(0,23);list=all.filter(g=>g.title.toUpperCase().includes(query));pos=0
}
function launch(){
 if(cabinet)notice=''
 current=list[pos];if(!current)return
 prefs.recent=[current.id,...prefs.recent.filter(id=>id!==current.id)].slice(0,100);persist()
 mode='loading';timer=setTimeout(()=>{mode='preview';render()},750)
}
const rear=['L2','R2']
const held=new Set()
function showRear(){
 for(const k of rear){
  const pressed=held.has(k)||previous.includes(k)
  $('[data-key="'+k+'"]').classList.toggle('held',pressed)
 }
}
function act(k){
 if(waitingForAudio&&k==='A'){boot.hidden=true;playIntro();return}
 if(!intro.hidden||!boot.hidden){finishIntro();return}
 const browsing=cabinet&&(mode==='list'||mode==='search'&&focus)
 if(rear.includes(k)&&!browsing){
  // The stock launcher has no known menu actions for the rear triggers.
  const button=$('[data-key="'+k+'"]')
  button.classList.add('down')
  setTimeout(()=>button.classList.remove('down'),130)
  return
 }
 const dx=Number(k==='Right')-Number(k==='Left'),dy=Number(k==='D')-Number(k==='U'),delta=dx||dy
 const lr=Number(k==='R')-Number(k==='L')
 if(sound&&prefs.volume){
  const a=new Audio('/'+(k==='B'?'PageBack':k==='A'?'SelectGame':lr?'FlyIn_H':mode==='home'?'FlyIn_V':'Browsing'))
  a.volume=prefs.volume/180;a.play().catch(()=>{})
 }
 const button=$('[data-key="'+k+'"]')
 if(button){button.classList.add('down');setTimeout(()=>button.classList.remove('down'),130)}
 if(cabinet&&['list','search','options'].includes(mode))feedback(k)
 if(cabinet&&['home','quick'].includes(mode)){
  feedback(k)
  cabinetInput(k,dx,dy,lr)
  if(k==='A'&&!['home','quick'].includes(mode)){
   screen.animate([{transform:'scale(1)'},{transform:'scale(1.035)'}],{duration:135})
   setTimeout(render,135);return
  }
 }else if(frog&&mode==='home'){
  if(delta||lr)indices[0]=wrap(indices[0]+delta+7*lr,systems.length)
  if(k==='Start'||(k==='A'&&system()==='options')){indices[2]=0;mode='options'}
  else if(k==='A'){query='';refresh();mode='list'}
 }else if(mode==='options'){
  let n=indices[2]
  if(k==='B'||(n===3&&k==='A'))mode='home'
  else if(dy)indices[2]=wrap(n+dy,4)
  else if(dx||k==='A'){
   if(n===2)prefs.scale^=1
   else if(n<2){const p=n?'light':'volume';prefs[p]=Math.max(0,Math.min(100,prefs[p]+5*(dx||1)))}
   persist()
  }
 }else if(mode==='home'){
  if(lr)page=wrap(page+lr,3)
  else if(dy||(!page&&dx))indices[page]=wrap(indices[page]+delta,[systems.length,4,6][page])
  else if(!page&&k==='A'){refresh();mode='list'}
  else if(page===1&&k==='A'){notice=media[indices[1]]+' playback unavailable in simulator';mode='info'}
  else if(page===2&&(dx||k==='A')){
   let i=indices[2]
   if(i<2){let p=i?'light':'volume';prefs[p]=Math.min(100,Math.max(0,prefs[p]+dx*5))}
   if(i===2){mode='info';notice='English only in this preview'}
   if(i===3)prefs.scale^=1
   if(i===4)mode='keymap'
   if(i===5)mode='reset'
   persist()
  }
 }else if(mode==='list'||mode==='search'){
  if(k==='B'){if(mode==='search'){mode='list';filter('')}else mode='home'}
  else if(k==='X'&&list.length){
   let id=list[pos].id
   if(cabinet&&shelf==='slots'){
    prefs.slots=prefs.slots.filter(v=>v!==id);persist();refresh();filter(query)
   }else{
   prefs.fav=prefs.fav.includes(id)?prefs.fav.filter(v=>v!==id):[id,...prefs.fav];persist()
   if(system()==='FAVORITE'){refresh();filter(query)}
   }
  }else if(k==='Y'){
   if(mode==='list'){mode='search';filter('');focus=false;row=col=0}
   else filter(query.slice(0,-1))
  }else if(mode==='search'&&(k==='Tab'||k==='Start'))focus=!focus
  else if(mode==='search'&&!focus&&!lr){
   row=wrap(row+dy,keys.length);col=wrap(Math.min(col,keys[row].length-1)+dx,keys[row].length)
   if(k==='A'){const c=keys[row][col];filter(c==='!'?'':c==='<'?query.slice(0,-1):query+c)}
  }else if(k==='A')launch()
  else if(browsing&&list.length){
   if(lr)jumpLetter(lr)
   else if(dy)pos=wrap(pos+dy,list.length)
   else pos=Math.max(0,Math.min(list.length-1,pos+dx*pageSize+50*((k==='R2')-(k==='L2'))))
  }else if(list.length)pos=wrap(pos+dy+(dx||lr)*10,list.length)
 }else if(mode==='pause'){
  choice=wrap(choice+dy,cabinet?3:4)
  if(cabinet&&choice===2&&k==='A'){
   prefs.slots=[current.id,...prefs.slots.filter(id=>id!==current.id)]
   persist();mode='preview';notice='Preview saved'
  }
  if(k==='B'||k==='Start'||(k==='A'&&!choice))mode='preview'
  else if(k==='A'&&choice===1)mode=query?'search':'list'
 }else if(mode==='preview'||mode==='loading'){
  if(k==='B'){clearTimeout(timer);mode=query?'search':'list'}
  else if(k==='Start'||k==='Select'){clearTimeout(timer);mode='pause';choice=0}
 }else if(mode==='reset'&&k==='A'){localStorage.removeItem(storeKey);location.reload()}
 else if(k==='B'||k==='A')mode='home'
 render()
}
for(const b of document.querySelectorAll('[data-key]'))b.onclick=()=>act(b.dataset.key)
$('#audio').onclick=()=>{
 if(waitingForAudio){boot.hidden=true;playIntro();return}
 sound=!sound
 intro.muted=!sound
 $('#audio').textContent=sound?'Sound on':'Sound off'
}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('article').requestFullscreen()
const map={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'Left',ArrowRight:'Right',Enter:'A',Escape:'B',Backspace:'B',x:'X',y:'Y',a:'A',b:'B',q:'L',e:'R',z:'L2',c:'R2',' ':'Start',Shift:'Select',Tab:'Tab'}
window.onkeydown=e=>{
 if(e.target===skin||e.altKey||e.ctrlKey||e.metaKey)return
 if(waitingForAudio&&map[e.key]==='A'){e.preventDefault();act('A');return}
 if(!intro.hidden||!boot.hidden){if(map[e.key]){e.preventDefault();finishIntro()}return}
 if(mode==='search'&&(/^[a-z0-9 ]$/i.test(e.key)||e.key==='Backspace')){
  e.preventDefault();filter(e.key==='Backspace'?query.slice(0,-1):query+e.key.toUpperCase());render();return
 }
 let k=map[e.key]||map[e.key.toLowerCase()]
 if(rear.includes(k)){held.add(k);showRear()}
 if(!k||(k==='Tab'&&mode!=='search'))return
 e.preventDefault()
 if(!e.repeat||e.key.startsWith('Arrow'))act(k)
}
window.onkeyup=e=>{
 if(held.delete(map[e.key.toLowerCase()]))showRear()
}
window.addEventListener('blur',()=>{held.clear();showRear()})
let previous=[]
const repeats=new Map()
function poll(){
 const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.mapping==='standard')
 const actions=['A','B','X','Y','L','R','L2','R2','Select','Start',null,null,'U','D','Left','Right']
 const now=pad?actions.filter((k,i)=>k&&pad.buttons[i]?.pressed):[]
 if(pad){
  const [x,y]=pad.axes
  if(Math.abs(x)>.6)now.push(x>0?'Right':'Left')
  if(Math.abs(y)>.6)now.push(y>0?'D':'U')
 }
 const time=performance.now()
 for(const k of previous)if(!now.includes(k))repeats.delete(k)
 for(const k of new Set(now)){
  const first=!previous.includes(k)
  const repeat=cabinet&&(mode==='list'||mode==='search'&&focus)&&['U','D','Left','Right'].includes(k)
  if(first||repeat&&time>=repeats.get(k)){
   if(repeat)repeats.set(k,time+(first?350:110))
   act(k)
  }
 }
 const changed=rear.some(k=>previous.includes(k)!==now.includes(k))
 previous=now
 if(changed)showRear()
 requestAnimationFrame(poll)
}
const intro=$('#intro'),replay=$('#replay')
const boot=$('#boot')
if(!frog)boot.hidden=true
else boot.src='/boot.png'
let watchdog,bootTimer,waitingForAudio=false
function startup(){
 level=0;shelf=''
 if(frog){clearTimeout(timer);page=0;indices=[0,0,0];mode='home';query='';render()}
 if(!frog||!boot.naturalWidth&&boot.complete){boot.hidden=true;playIntro();return}
 boot.hidden=false
 replay.hidden=false
 replay.textContent='Skip intro'
 $('#status').textContent='avacado labs  ·  Power on'
 bootTimer=setTimeout(()=>{boot.hidden=true;playIntro()},1600)
}
boot.onclick=()=>{if(waitingForAudio){boot.hidden=true;playIntro()}else finishIntro()}
function finishIntro(){
 waitingForAudio=false
 $('#audio').textContent=sound?'Sound on':'Sound off'
 clearTimeout(bootTimer);boot.hidden=true
 clearTimeout(watchdog)
 intro.pause()
 intro.hidden=true
 replay.textContent='Replay startup'
 render()
}
function playIntro(){
 waitingForAudio=false
 clearTimeout(watchdog)
 intro.muted=!sound
 intro.volume=Math.min(1,Math.max(0,prefs.volume/100))
 $('#audio').textContent=sound?'Sound on':'Sound off'
 intro.hidden=false
 intro.currentTime=0
 replay.hidden=false
 replay.textContent='Skip intro'
 $('#status').textContent='Scarlett’s Arcade  ·  Press Start to skip'
 watchdog=setTimeout(finishIntro,16000)
 intro.play().catch(err=>{
  if(intro.hidden||err.name==='AbortError')return
  if(err.name!=='NotAllowedError'||intro.muted){finishIntro();return}
  // Keep the full soundtrack available from frame one after a user gesture.
  clearTimeout(watchdog)
  waitingForAudio=true
  $('#audio').textContent='Play with sound'
  $('#status').textContent='Click the screen or press Enter to play with sound  ·  Start skips'
  if(frog)boot.hidden=false
 })
}
intro.onended=finishIntro
intro.onerror=()=>{finishIntro();replay.hidden=true}
intro.onclick=()=>waitingForAudio?playIntro():finishIntro()
replay.onclick=()=>intro.hidden&&boot.hidden?startup():finishIntro()
intro.src='/intro.mp4'
render();startup();poll()
