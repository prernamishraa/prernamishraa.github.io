const $=s=>document.querySelector(s)
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true})
function tick(){$('time').textContent=clock.format(new Date())}
tick()
setInterval(tick,10000)
const names=[['en','prerna','pen',1],['hi','प्रेरणा','devanagari',.88],['or','ପ୍ରେରଣା','oriya',.85],['kn','ಪ್ರೇರಣಾ','kannada',.73],['bn','প্রেরণা','bengali',.9],['ta','பிரேரணா','tamil',.56]]
const label=$('#name'),motion=matchMedia('(prefers-reduced-motion: reduce)')
let index=0,timer
function next(){
 const [lang,word,font,scale]=names[++index%names.length]
 label.lang=lang
 label.style.fontFamily=font
 label.style.fontSize=scale+'em'
 label.textContent=word
 if(!motion.matches)label.animate([{opacity:.6},{opacity:1}],{duration:220})
}
function start(){clearInterval(timer);if(!motion.matches)timer=setInterval(()=>{if(!document.hidden&&!$('dialog').open&&!label.matches(':hover,:focus-visible'))next()},3900)}

motion.onchange=start
names.forEach(([,word,font])=>document.fonts.load('50px '+font,word))
start()
document.querySelectorAll("nav [data-page]").forEach(el=>{const s=document.createElement("span");s.textContent=el.textContent;el.lastChild.replaceWith(s)})
const modal=$('dialog')
$('#intro').onclick=()=>showPage({dataset:{page:'about'},textContent:'about me'})
document.querySelectorAll('nav button[data-page]').forEach(btn=>btn.onclick=()=>showPage(btn))
function showPage(btn){
 modal.dataset.page=btn.dataset.page
 if(typeof modal._reset==='function')modal._reset()

 $('#heading').textContent=btn.textContent
 $('article').replaceChildren(document.getElementById(btn.dataset.page).content.cloneNode(true))
 if(btn.dataset.page==='food')board()
 if($('#toBooks'))$('#toBooks').onclick=()=>$('button[data-page=shelf]').click()
 if(btn.dataset.page==='shelf')fillShelf()
 if(btn.dataset.page==='chess'){
  const root=$('#match')
  import('/match.js').then(m=>{if(root.isConnected)modal._reset=m.play(root)}).catch(()=>{root.textContent='couldn’t load the board. reopen chess to try again.'})
 }
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
function syncWriting(){
 if(location.hash==='#writing')showPage($('nav [data-page=writing]'))
 else if(modal.open&&modal.dataset.page==='writing')modal.close()
}
window.addEventListener('hashchange',syncWriting)
syncWriting()
modal.onclose=()=>{
 if(location.hash==='#writing')history.replaceState(null,'',location.pathname+location.search)
 modal._reset?.();modal._reset=null;$('article').replaceChildren()}
const record=$('#record'),panel=$('#player'),deck=$('.deck'),status=$('#track')
const songs=[
 ['Vienna','Billy Joel','4U45aEWtQhrm8A5mxPaFZ7'],
 ['Matilda','Harry Styles','6uvh0In7u1Xn4HgxOfAn8O'],
 ['Glimpse of Us','Joji','2mlNgAeIBnL78ZriXgrRHz'],
 ['The Night We Met','Lord Huron','0QZ5yyl6B6utIWkxeBDxQN'],
 ['Scott Street','Phoebe Bridgers','21uFPefbgeR3QLVJWATlrr']
]
let song=0,player,api,ready=false,watch,wants=false,active=false,version=0,lastPosition=0
try{song=Number(localStorage.getItem('nextTrack'))||0;if(!songs[song])song=0}catch{}
function paint(message){
 const [title,artist]=songs[song]
 record.querySelector('strong').style.backgroundImage='url(/'+songs[song][2]+'.jpg)'
 record.title=title+' · '+artist
 record.classList.toggle('playing',active)
 record.setAttribute('aria-label',(wants?'Pause ':'Play ')+title+' by '+artist)
 record.querySelector('em').textContent=title
 record.querySelector('small').textContent=artist
 status.textContent=message||title
 deck.classList.toggle('show',wants||!!message)
}
function ask(){
 clearTimeout(watch)
 wants=true
 paint('loading…')
 watch=setTimeout(()=>{if(!active){wants=false;paint('try again')}},18000)
 if(ready)player.play()
}
function mount(){
 const current=++version
 const uri='spotify:track:'+songs[song][2]
 ready=false;lastPosition=0
 player?.pause()
 player?.destroy?.()
 player=null
 const host=document.createElement('div')
 panel.replaceChildren(host)
 api.createController(host,{uri,width:'100%',height:80},c=>{
  if(version!==current){c.destroy?.();return}
  player=c
  const frame=panel.querySelector('iframe')
  if(frame){frame.tabIndex=-1;frame.loading='eager'}
  c.addListener('ready',()=>{
   if(current!==version)return
   ready=true
   if(wants)c.play()
  })
  c.addListener('playback_update',({data:d})=>{
   if(current!==version||d.isBuffering)return
   if(!d.isPaused){
    if(!wants){c.pause();return}
    if(!active){
     clearTimeout(watch)
     active=true;paint()
     try{localStorage.setItem('nextTrack',String((song+1)%songs.length))}catch{}
    }
    lastPosition=d.position
   }else if(active&&wants){
    const finished=d.duration>0&&Math.max(lastPosition,d.position)>=d.duration-1300
    if(finished||(lastPosition>5000&&d.position===0)){change(1);return}
    active=wants=false;paint()
   }
  })
 })
}
function change(delta){
 song=(song+delta+songs.length)%songs.length
 active=false
 if(api)mount()
 ask()
}
$('#prev').onclick=()=>change(-1)
$('#next').onclick=()=>change(1)
record.onclick=()=>{
 if(wants){
  clearTimeout(watch);active=wants=false;player?.pause();paint()
 }else ask()
}
paint()
window.onSpotifyIframeApiReady=a=>{api=a;mount()}
const sdk=document.createElement('script')
sdk.src='https://open.spotify.com/embed/iframe-api/v1'
sdk.onerror=()=>{clearTimeout(watch);wants=false;paint('unavailable')}
document.head.append(sdk)
function board(){
 const picksEndpoint=['prerna-mishra.com','www.prerna-mishra.com','prernamishraa.github.io'].includes(location.hostname)?'https://prerna-mishra.smilingnashi8.chatgpt.site/api/picks':'/api/picks'
 const form=$('#pick'),note=$('#message'),list=$('#picks'),more=$('#more')
 let last=0,version=0
 async function read(reset=false){
  const current=++version
  more.disabled=true
  try{
   const res=await fetch(picksEndpoint+(!reset&&last?'?before='+last:''),{cache:'no-store'})
   if(!res.ok)throw Error()
   const result=await res.json()
   if(current!==version)return
   if(reset)list.replaceChildren()
   for(const item of result.items){
    const row=document.createElement('div'),title=document.createElement('strong')
    title.textContent=item.place+' · '+item.city
    row.append(title,document.createElement('br'),item.dish)
    list.append(row)
    last=item.id
   }
   if(!list.children.length)list.textContent='be the first to leave a pick.'
   more.hidden=!result.more
  }catch{note.textContent='couldn’t load the list.';more.textContent='retry';more.hidden=false}
  finally{more.disabled=false}
 }
 more.onclick=()=>read()
 form.onsubmit=async e=>{
  e.preventDefault()
  const button=form.querySelector('button')
  button.disabled=true
  note.textContent='saving…'
  try{
   const res=await fetch(picksEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))})
   const data=await res.json()
   if(!res.ok){note.textContent=data.error||'couldn’t save. please retry.';return}
   form.reset();note.textContent='added to the list.';await read(true)
  }catch{note.textContent='couldn’t save. please retry.'}finally{button.disabled=false}
 }
 read(true)
}
function initPortrait(){
 const face=$('#face')
 face.style.borderRadius='22%'
 face.style.overflow='hidden'
 face.style.transformOrigin='50% 65%'
 face.style.willChange='transform'
 let x=0,y=0,tx=0,ty=0,frame=0,last=0
 function animate(t){
  const gain=1-Math.exp(-Math.min(40,t-(last||t-16))/110)
  last=t;x+=(tx-x)*gain;y+=(ty-y)*gain
  face.style.transform='perspective(650px) rotateX('+(-y*14)+'deg) rotateY('+(x*22)+'deg) rotateZ('+(x*3)+'deg)'
  if(Math.abs(tx-x)+Math.abs(ty-y)>.001)frame=requestAnimationFrame(animate)
  else frame=0
 }
 function aim(u,v){
  tx=motion.matches?0:u;ty=motion.matches?0:v
  if(!frame){last=0;frame=requestAnimationFrame(animate)}
 }
 function follow(e){
  if(modal.open||e.pointerType==='touch')return
  const box=face.getBoundingClientRect()
  aim(Math.tanh((e.clientX-box.x-box.width/2)/(box.width*1.7)),Math.tanh((e.clientY-box.y-box.height/2)/(box.height*1.7)))
 }
 function center(){aim(0,0)}
 window.addEventListener('pointermove',follow,{passive:true})
 document.documentElement.addEventListener('pointerleave',center)
 window.addEventListener('blur',center)
 motion.addEventListener('change',center)
 const intro=$('#intro')
 intro.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')aim(.55,-.2)},{passive:true})
 intro.addEventListener('pointerup',e=>{if(e.pointerType==='touch')center()},{passive:true})
 intro.addEventListener('pointercancel',center,{passive:true})
}
initPortrait()
const lib=document.createElement('script')
lib.src='/motion.js'
document.head.append(lib)
const colours=['#835542','#2d5856','#a94c36','#3b4865','#d7ba82','#6b3646','#647248','#42372a']
async function fillShelf(){
 const root=$('.library'),rows=$('.rows'),reader=$('.reader'),volume=$('.volume')
 let books
 try{books=await fetch('/books.json',{cache:'no-cache'}).then(r=>r.json())}catch{rows.textContent='the shelf couldn’t load. try reopening it.';return}
 if(!root.isConnected)return
 let angle=0,drag,origin,selected
 function rotate(a){
  angle=a;volume.style.transform='rotateY('+a+'deg)'
  volume.setAttribute('aria-valuenow',Math.round((a%360+360)%360))
 }
 const prev=root.querySelector('.prevBook'),next=root.querySelector('.nextBook')
 function browse(step){
  const list=Array.from(rows.children)
  const dest=list[(list.indexOf(selected)+step+list.length)%list.length]
  if(dest&&dest!==selected)inspect(books[dest.dataset.index],Number(dest.dataset.index),dest,step)
 }
 prev.onclick=()=>browse(-1)
 next.onclick=()=>browse(1)
 function inspect(b,i,button,step=0){
  volume.getAnimations().forEach(a=>a.cancel())
  const list=Array.from(rows.children),position=list.indexOf(button)
  prev.hidden=next.hidden=list.length<2
  root.querySelector('.counter').textContent=(position+1)+' / '+list.length
  for(const dir of [-1,1]){const src=books[list[(position+dir+list.length)%list.length].dataset.index].image;if(src)new Image().src=src}
  selected=button
  reader.hidden=false
  root.parentNode.parentNode.scrollTop=0
  volume.style.setProperty('--cloth',colours[i%8])
  volume.querySelector('.binding').textContent=b.title
  volume.querySelector('.back').textContent=b.title+' · '+b.author
  let pic=volume.querySelector('img')
  pic.hidden=!b.image;pic.onerror=()=>pic.hidden=true;pic.alt=b.title+' cover';if(b.image)pic.src=b.image;else pic.removeAttribute('src')
  pic.parentNode.dataset.title=b.title
  reader.querySelector('.byline').textContent=b.title+' · '+b.author
  reader.querySelector('a').href=b.link
  rotate(-17)
  if(!motion.matches&&window.MintMotion){
   const m=window.MintMotion,l=m.createMotionLayout([{width:.58,thickness:.1}]),frames=[]
   let ms=0
   for(const phase of ['extract-next','turn-next','settle-next']){
    ms+=m.browsePhaseDuration[phase]*1000
    for(let k=0;k<=10;k++){
     const p=m.browseMotionPose(phase,k/10,l)
     frames.push({transform:'translateZ('+((p.z-l.presentedZ)*285)+'px) rotateY('+(p.yaw*57.296*(step||1)-17)+'deg) scale('+p.scale/l.presentedScale+')'})
    }
   }
   volume.animate(frames,{duration:ms*1.45})
  }
  if(!step)volume.focus({preventScroll:true})
 }
 volume.onpointerdown=e=>{volume.getAnimations().forEach(a=>a.cancel());drag=e.clientX;origin=angle;volume.setPointerCapture(e.pointerId)}
 volume.onpointermove=e=>{if(drag!=null)rotate(origin+(e.clientX-drag)*1.2)}
 volume.onlostpointercapture=()=>drag=null
 reader.onkeydown=e=>{
  if(!['ArrowRight','ArrowLeft'].includes(e.key))return
  e.preventDefault()
  const dir=e.key==='ArrowRight'?1:-1
  if(e.shiftKey||prev.hidden)rotate(angle+dir*20)
  else browse(dir)
 }
 function back(){reader.hidden=true;selected?.focus()}
 $('#returnBook').onclick=back
 modal.oncancel=e=>{if(!reader.hidden){e.preventDefault();back()}}
 modal._reset=()=>{modal.oncancel=null}
 function draw(filter){
  rows.replaceChildren()
  root.querySelectorAll('[data-filter]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.filter===filter))
  books.forEach((b,i)=>{
   if(filter==='favorites'?b.rating!==5:filter!=='all'&&b.shelf!==filter)return
   const btn=document.createElement('button')
   btn.dataset.index=i;btn.textContent=b.title;btn.title=b.title+' · '+b.author
   btn.style.backgroundColor=colours[i%8]
   btn.style.height=(178+i*17%32)+'px'
   btn.style.color=i%8===4?'#382817':'#fff0ca'
   btn.onclick=()=>inspect(b,i,btn)
   rows.append(btn)
  })
 }
 root.querySelectorAll('[data-filter]').forEach(btn=>{const filter=btn.dataset.filter;const count=books.filter(b=>filter==='all'||(filter==='favorites'?b.rating===5:b.shelf===filter)).length;btn.textContent+=' ('+count+')';btn.onclick=()=>draw(filter)})
 draw('all')
}
