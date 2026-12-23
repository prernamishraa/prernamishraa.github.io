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
 const face=$('#face'),pic=face.querySelector('img'),canvas=face.querySelector('canvas')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const resolution=canvas.width=canvas.height=360
 const {abs,cos,sin,sqrt,min,max,PI}=Math
 const ink='#080707', skin='#fff3e4',shade='#ebd6c2'
 // Sections of the head: height, half-width, depth of axis, front radius.
 // The chin sits well forward of the neck, the cranium extends behind it.
 const rings=[
 [70,4,-10,10],[110,155,-5,160],[185,232,0,261],[275,272,0,316],
 [400,294,0,348],[500,300,0,349],[575,303,0,338],[655,302,0,349],
 [735,289,14,338],[820,271,38,321],[895,238,75,273],[951,192,122,211],
 [1004,129,183,127],[1028,91,215,83],[1046,49,235,49],[1052,0,256,0]]
 function section(h){
  const i=max(1,rings.findIndex(r=>r[0]>=h)),a=rings[i-1],b=rings[i],t=(h-a[0])/(b[0]-a[0])
  return a.map((v,j)=>v+t*(b[j]-v))
 }
 function surface(x,h,offset=0){
  const [,w,z,d]=section(h)
  return [x,h,z+d*sqrt(max(0,1-(x/w)**2))+offset]
 }
 const skull=[]
 for(const [h,w,z,d] of rings)for(let k=0;k<72;k++){
  const u=k*PI/36
  skull.push([w*sin(u),h,z+d*cos(u)])
 }
 // Visible contour changes with both axes of the head. Include the far
 // side and underside, not just the points visible from the front.
 function outline(points){
  points.sort((a,b)=>a[0]-b[0])
  function side(list){
   const out=[]
   for(const p of list){
    while(out.length>=2){
     const b=out.at(-1),a=out.at(-2)
     if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break
     out.pop()
    }
    out.push(p)
   }
   out.pop()
   return out
  }
  return side(points).concat(side(points.reverse()))
 }
 function draw(a,b){
  const yaw=.64*a,pitch=.365*b,roll=.03*a
  const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll)
  ctx.resetTransform();ctx.clearRect(0,0,resolution,resolution)
  ctx.translate(resolution/2,resolution/2);ctx.scale(resolution/1654,resolution/1654);ctx.translate(0,-627)
  ctx.lineCap=ctx.lineJoin='round'
  function P([x,y,z]){
   const v=(y-625)*cp+z*sp,d=z*cp-(y-625)*sp
   const u=x*cy+d*sy,f=3600/(3940-d*cy+x*sy)
   return [(u*cr-v*sr)*f+38*a,625+(v*cr+u*sr)*f+20*b]
  }
  function shape(points,fill=ink,line=0,color=ink){
   ctx.beginPath();ctx.moveTo(...points[0])
   for(let i=1;i<points.length;i++){
    const p=points[i]
    if(p.length===6)ctx.bezierCurveTo(...p)
    else if(p.length===4)ctx.quadraticCurveTo(...p)
    else ctx.lineTo(...p)
   }
   if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
   if(line){ctx.lineWidth=line;ctx.strokeStyle=color;ctx.stroke()}
  }
  function dot([x,y],w,h,fill){
   ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,PI*2);ctx.fillStyle=fill;ctx.fill()
  }
  // Back of the hair follows the skull at the crown and rests on the shoulders.
  const top=64+54*(1-cp)+22*b
  for(const s of [-1,1]){
   const edge=(x,y)=>[x*s*(1-.072*s*a)+a*(28-.07*y),y+min(1,y/500)*s*a*17]
   shape([[0,top+10],[...edge(169,top-89),...edge(396,top+90),...edge(466,508)],
    [...edge(515,695),...edge(602,758),...edge(514,856)],
    [...edge(504,940),...edge(623,960),...edge(604,1084)],
    [...edge(578,1164),...edge(535,1156),...edge(587,1143)],
    [...edge(507,1267),...edge(334,1214),...edge(370,1208)],
    [...edge(278,1253),...edge(120,1224),0,1198]],ink,4)
   shape([edge(479,674),[...edge(594,823),...edge(431,809),...edge(514,991)],
    [...edge(446,850),...edge(590,827),...edge(479,674)]],skin)
   shape([edge(342,890),[...edge(288,1024),...edge(382,1138),...edge(474,1176)],
    [...edge(367,1114),...edge(300,1009),...edge(342,890)]],skin)
  }
  shape([[-185,768],[ -144,1052,-120,1165,-324,1251],[324,1251],[120,1165,144,1052,185,768]],skin,9)
  ctx.save();ctx.clip()
  const jaw=outline(skull.map(P))
  shape(jaw.map(([x,y])=>[x-24*a,y+42]),shade)
  ctx.restore()
  // Ears disappear behind the far cheek.
  for(const s of [-1,1]){
   const ear=(x,y)=>P([s*x,y,6])
   shape([ear(255,644),[...ear(376,557),...ear(347,855),...ear(261,787)]],skin,10)
   shape([ear(312,684),[...ear(345,666),...ear(311,772)]],null,7)
  }
  shape(jaw,skin,11)
  ctx.save();ctx.clip()
  if(abs(a)>.05){
   ctx.globalAlpha=abs(a)*.62
   shape(jaw,null,abs(a)*76,shade)
   ctx.globalAlpha=1
  }
  for(const s of [-1,1]){
   const inset=max(0,s*a)**2*19
   const F=(x,y,z=0)=>{
    const pt=P(surface(x*s,y,z))
    pt[0]-=s*inset
    pt[1]+=sp*(x-146)*.39
    return pt
   }
   const width=max(.25,cy-s*sy*.59)

   shape([F(54,514),[...F(76,461),...F(223,427),...F(264,491)],
    [...F(194,451),...F(133,503),...F(54,514)]])
   shape([F(75,563),[...F(110,508),...F(203,511),...F(233,550)]],null,5)
   const inside=F(67,585),outside=F(219,570)
   const lid=[inside,[...F(112,532),...F(182,527),...outside]]
   shape([...lid,[...F(172,609),...F(128,590),...inside]],'#fffcf6',4)
   ctx.save();ctx.clip()
   const iris=P(surface(s*146+a*14,567+b*8))
   iris[0]-=s*inset
   dot(iris,30*min(1.1,width),31,ink)
   dot([iris[0]+4,iris[1]-7],6,6,'white')
   ctx.restore()
   shape([...lid,[...F(233,568),...F(242,563)], [...F(215,563),...F(210,534),...F(164,535)],
    [...F(119,529),...F(79,560),...inside]],ink,3)
   shape([F(92,607),[...F(133,631),...F(202,614)]],null,4)
   shape([F(126,786),[...F(153,805),...F(148,830)]],null,4)
  }
  const F=(x,y,z=0)=>P(surface(x,y,z))
  ctx.restore()
  const s=a<0?-1:1
  // Nose ridge and projecting tip occlude the far side on three-quarter turns.
  const bridge=[F(16*s,554,6),[...F(16*s,621,58),...F(32*s,663,82),...F(28*s,705,82)],
   [...F(32*s,731,84),...F(25*s,751,86),...F(0,758,68)]]
  shape([...bridge,F(-42*s,714,26)],skin)
  ctx.globalAlpha=min(1,.12+abs(a)*2);shape(bridge,null,4+4*abs(a));ctx.globalAlpha=1
  for(const i of [-1,1]){
   ctx.globalAlpha=min(1,max(0,(.86-i*a)*4))
   shape([F(i*69,700,12),[...F(i*99,732,34),...F(i*74,761,28),...F(i*44,752,39)]],null,6)
   ctx.globalAlpha=1
   shape([F(i*54,745,34),[...F(i*32,730,54),...F(i*22,741,64),...F(i*14,753,65)]],ink,3)
  }
  dot(F(131,756),4,4,ink)
  shape([F(-130,821),[...F(-90,832),...F(-40,798),...F(4,816)],
   [...F(54,796),...F(91,832),...F(139,814)]],null,5)
  shape([F(-130,821),[...F(-76,838),...F(-45,831),...F(6,840)],
   [...F(56,832),...F(105,838),...F(139,814)]],null,8)
  shape([F(-76,866),[...F(-36,899),...F(46,892),...F(89,861)],
   [...F(46,907),...F(-37,908),...F(-76,866)]])
  for(const i of [-1,1])dot(F(i*133,818),6,8,ink)
  // Hairline follows the forehead, with the part wrapping up over the crown.
  const part=P([0,225,304]),peak=P([0,38,34])
  for(const s of [-1,1]){
   const H=(x,y,z)=>P([s*x,y,z]),edge=[s*405+12*a,480+60*b]
   const far=max(0,s*a)
   const temple=H(289+far*93,525,109+far*35)
   shape([part,[...H(155,197+far*32,285),...H(227+far*55,300+far*28,254),...temple],
    [...H(316+far*145,611,106),...H(371+far*113,696,91),...H(458+far*39,735,41)],
    edge,[s*356,top+49,s*133,top-66,0,top+10],peak,part],ink,5)
  }
  shape([peak,[...P([-15,84,173]),...P([7,156,277]),...part],
    [...P([11,121,250]),...P([-4,75,115]),...peak]],skin,3,skin)
  for(const s of [-1,1]){
   const H=(x,y,z)=>P([s*x,y,z])
   shape([H(33,147,273),[...H(166,93,237),...H(276,210,187),...H(341,417,162)],
    [...H(278,184,188),...H(152,92,236),...H(33,147,273)]],skin)
  }
  pic.style.opacity=0;canvas.style.opacity=1
 }
 let x=0,y=0,tx=0,ty=0,frame=0,last=0
 function animate(t){
  const gain=1-Math.exp(-min(40,t-last)/76)
  last=t;x+=(tx-x)*gain;y+=(ty-y)*gain
  const moving=abs(tx-x)+abs(ty-y)>.001
  if(!moving){x=tx;y=ty}
  draw(x,y)
  frame=moving?requestAnimationFrame(animate):0
 }
 function set(u,v){
  tx=motion.matches?0:u;ty=motion.matches?0:v
  if(!frame)frame=requestAnimationFrame(animate)
 }
 function follow(e){
  if(modal.open)return
  const box=face.getBoundingClientRect(),size=box.width
  if(!size)return
  const u=Math.tanh((e.clientX-box.x-size*.5)/(size*1.53)),v=Math.tanh((e.clientY-box.y-size*.46)/(size*1.32))
  const scale=max(1,Math.hypot(u,v)/1.16)
  set(u/scale,v/scale)
 }
 const center=()=>set(0,0)
 window.addEventListener('pointermove',follow,{passive:true})
 window.addEventListener('pointerdown',follow,{passive:true})
 window.addEventListener('pointerup',e=>{if(e.pointerType==='touch')center()})
 window.addEventListener('pointercancel',center)
 document.documentElement.addEventListener('pointerleave',center)
 window.addEventListener('blur',center)
 motion.addEventListener('change',center)
 draw(0,0)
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
