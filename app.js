const {games:stockGames,frames}=await (await fetch('/data')).json()
const menuData=await fetch('/frog')
const {groups,titles}=menuData.ok?await menuData.json():{groups:[],titles:[]}
const frog=!new URLSearchParams(location.search).has('stock')&&titles.length>0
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
const system=()=>systems[indices[0]]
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
 const g=groups[indices[0]]
 const homePage=mode==='home',config=mode==='options'
 const entries=homePage?groups:config?['Volume','Brightness','Display mode','Return']:list
 const cursor=homePage?indices[0]:config?indices[2]:pos
 const first=Math.max(0,Math.min(cursor-3,entries.length-7))
 const red='#e83e48'
 markup+='<g class="frog"><image href="/wall/'+g.sys+'" width="854" height="480" preserveAspectRatio="xMidYMid slice"/>'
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
 if(!entries.length)text('No games yet',49,130,24)
 if(!homePage&&!config&&entries.length){
  rect(475,116,354,274,'#080b15df')
  image('cover/'+list[pos].id,492,133,320,240)
 }
 rect(0,437,854,43,'#0b0d17f5')
 text(homePage?'L / R   Page         START   Settings':config?'Left / Right   Adjust':'X   Favorite        Y   Search',23,466,19)
 text(homePage?'A   Open':'B   Back       A   Select',826,466,20,'white','end')
 markup+='</g>'
}
function render(){
 markup=''
 if(frog&&['home','list','options'].includes(mode))frogMenu()
 else if(mode==='home')home()
 else if(['list','search'].includes(mode))library()
 else if(mode==='pause'){frame('pause',0);frame('pause',choice+1)}
 else if(mode==='loading')image('load_bg')
 else if(mode==='keymap')image('KeyMapping')
 else if(mode==='preview'){
  rect(0,0,854,480,'#101820');image('cover/'+current.id,267,58,320,240)
  text(current.title.slice(0,48),427,345,25,'white','middle')
  text('Preview only  •  START for menu  •  B to return',427,412,20,'#9de4fb','middle')
 }else{
  home();rect(0,0,854,480,'#000a');rect(117,154,620,170,'#15334d')
  text(mode==='reset'?'Reset simulator preferences and history?':notice,427,228,24,'white','middle')
  text(mode==='reset'?'A Confirm     B Cancel':'B Return',427,284,20,'#8ee6ff','middle')
 }
 screen.innerHTML=markup
 screen.style.filter='brightness('+(0.4+prefs.light*.008)+')'
 $('#status').textContent=mode==='search'?'Type to filter · Tab switches keyboard and results · Enter confirms':mode==='pause'?'Pause menu preview · Save and load unavailable':mode==='home'&&!page?(frog?groups[indices[0]].label:system())+'  ·  '+(indices[0]+1)+' / '+systems.length:''
}
function refresh(){
 const s=system()
 all=s==='AllEMU'?games:s==='FAVORITE'?prefs.fav.map(id=>games.find(g=>g.id===id)).filter(Boolean):s==='HISTORY'?prefs.recent.map(id=>games.find(g=>g.id===id)).filter(Boolean):games.filter(g=>g.sys===({PS1:'PS',SWC:'WSC'}[s]||s))
 list=all;pos=0
}
function filter(q){
 query=q.slice(0,23);list=all.filter(g=>g.title.toUpperCase().includes(query));pos=0
}
function launch(){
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
 if(!intro.hidden||!boot.hidden){finishIntro();return}
 if(rear.includes(k)){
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
 if(frog&&mode==='home'){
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
   prefs.fav=prefs.fav.includes(id)?prefs.fav.filter(v=>v!==id):[id,...prefs.fav];persist()
   if(system()==='FAVORITE'){refresh();filter(query)}
  }else if(k==='Y'){
   if(mode==='list'){mode='search';filter('');focus=false;row=col=0}
   else filter(query.slice(0,-1))
  }else if(mode==='search'&&(k==='Tab'||k==='Start'))focus=!focus
  else if(mode==='search'&&!focus&&!lr){
   row=wrap(row+dy,keys.length);col=wrap(Math.min(col,keys[row].length-1)+dx,keys[row].length)
   if(k==='A'){const c=keys[row][col];filter(c==='!'?'':c==='<'?query.slice(0,-1):query+c)}
  }else if(k==='A')launch()
  else if(list.length)pos=wrap(pos+dy+(dx||lr)*10,list.length)
 }else if(mode==='pause'){
  choice=wrap(choice+dy,4)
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
$('#audio').onclick=()=>{$('#audio').textContent=(sound=!sound)?'Sound on':'Sound off'}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('article').requestFullscreen()
const map={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'Left',ArrowRight:'Right',Enter:'A',Escape:'B',Backspace:'B',x:'X',y:'Y',a:'A',b:'B',q:'L',e:'R',z:'L2',c:'R2',' ':'Start',Shift:'Select',Tab:'Tab'}
window.onkeydown=e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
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
function poll(){
 const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.mapping==='standard')
 const actions=['A','B','X','Y','L','R','L2','R2','Select','Start',null,null,'U','D','Left','Right']
 const now=pad?actions.filter((k,i)=>k&&pad.buttons[i]?.pressed):[]
 if(pad){
  const [x,y]=pad.axes
  if(Math.abs(x)>.6)now.push(x>0?'Right':'Left')
  if(Math.abs(y)>.6)now.push(y>0?'D':'U')
 }
 for(const k of new Set(now))if(!previous.includes(k))act(k)
 const changed=rear.some(k=>previous.includes(k)!==now.includes(k))
 previous=now
 if(changed)showRear()
 requestAnimationFrame(poll)
}
const intro=$('#intro'),replay=$('#replay')
const boot=$('#boot')
if(!frog)$('header span').textContent='SF3000 / STOCK'
else boot.src='/boot.png'
let watchdog,bootTimer
function startup(){
 if(frog){clearTimeout(timer);page=0;indices=[0,0,0];mode='home';query='';render()}
 if(!frog||!boot.naturalWidth&&boot.complete){boot.hidden=true;playIntro();return}
 boot.hidden=false
 replay.hidden=false
 replay.textContent='Skip intro'
 $('#status').textContent='Scarlett’s Arcade  ·  Power on'
 bootTimer=setTimeout(()=>{boot.hidden=true;playIntro()},1600)
}
boot.onclick=()=>finishIntro()
function finishIntro(){
 clearTimeout(bootTimer);boot.hidden=true
 clearTimeout(watchdog)
 intro.pause()
 intro.hidden=true
 replay.textContent='Replay startup'
 render()
}
function playIntro(){
 intro.hidden=false
 intro.currentTime=0
 replay.hidden=false
 replay.textContent='Skip intro'
 $('#status').textContent='Scarlett’s Arcade  ·  Press Start to skip'
 watchdog=setTimeout(finishIntro,16000)
 intro.play().catch(err=>{if(err.name!=='AbortError')finishIntro()})
}
intro.onended=finishIntro
intro.onerror=()=>{finishIntro();replay.hidden=true}
intro.onclick=finishIntro
replay.onclick=()=>intro.hidden&&boot.hidden?startup():finishIntro()
intro.src='/intro.mp4'
render();startup();poll()
