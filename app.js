const {games,frames}=await (await fetch('/data')).json()
const $=s=>document.querySelector(s),screen=$('#display')
const systems='AllEMU MAME PS1 FC SFC MD GB GBC GBA PCE ATARI SMS GG NGPC SWC FAVORITE HISTORY DOWNLOAD'.split(' ')
const media=['Movie','Music','Photo','E-Book']
const settings=['SetVolume','SetLight','SetLanguage','SetScreen','SetKeyMap','SetFacRest']
const keys=['123456','7890 ','ABCDEF','GHIJKL','MNOPQR','STUV!','WXYZ<']
const wrap=(v,n)=>(v+n)%n
const stored=JSON.parse(localStorage.sf3000||'{}')
const prefs={volume:49,light:75,scale:0,fav:[],recent:[],...stored}
const persist=()=>localStorage.sf3000=JSON.stringify(prefs)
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
function render(){
 markup=''
 if(mode==='home')home()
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
 $('#status').textContent=mode==='search'?'Type to filter · Tab switches keyboard and results · Enter confirms':mode==='pause'?'Pause menu preview · Save and load unavailable':mode==='home'&&!page?system()+'  ·  '+(indices[0]+1)+' / '+systems.length:''
}
function refresh(){
 const s=system()
 all=s==='AllEMU'?games:s==='FAVORITE'?prefs.fav.map(id=>games[id]).filter(Boolean):s==='HISTORY'?prefs.recent.map(id=>games[id]).filter(Boolean):games.filter(g=>g.sys===({PS1:'PS',SWC:'WSC'}[s]||s))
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
 if(mode==='home'){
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
 }else if(mode==='reset'&&k==='A'){localStorage.removeItem('sf3000');location.reload()}
 else if(k==='B'||k==='A')mode='home'
 render()
}
for(const b of document.querySelectorAll('[data-key]'))b.onclick=()=>act(b.dataset.key)
$('#audio').onclick=()=>{$('#audio').textContent=(sound=!sound)?'Sound on':'Sound off'}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('article').requestFullscreen()
const map={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'Left',ArrowRight:'Right',Enter:'A',Escape:'B',Backspace:'B',x:'X',y:'Y',a:'A',b:'B',q:'L',e:'R',z:'L2',c:'R2',' ':'Start',Shift:'Select',Tab:'Tab'}
window.onkeydown=e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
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
render();poll()
