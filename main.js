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
// Move the photographed irises inside fixed eyelid contours, before rotating the head.
function eyePatch(texture){
 const surface=document.createElement('canvas')
 surface.width=160;surface.height=32
 const ctx=surface.getContext('2d')
 ctx.drawImage(texture,-280,-184)
 const original=ctx.getImageData(0,0,160,32).data
 const rgba=new Uint8Array(original)
 const clamp=n=>Math.max(0,Math.min(1,n))
 const mask=[]
 for(const [cx,cy,rx,ry,slope,light] of [[308,196.8,21,4.9,.065,1],[400,201,19.5,4.5,.08,.77]]){
  for(let y=0;y<32;y++)for(let x=0;x<160;x++){
   const dx=x+280.5-cx,dy=y+184.5-cy
   const t=dx/rx,h=ry*(1-t*t)
   const height=dy-slope*dx-1.2*t*t
   const alpha=clamp((h-Math.abs(height)+.45)/1.45)
   if(alpha>0)mask.push({x,y,dx,dy,alpha,brightness:light*(.91-.43*t*t+.066*height)})
  }
 }
 return (gx,gy)=>{
  const sx=gx*8.4,sy=gy*3.1
  for(const {x,y,dx,dy,alpha,brightness} of mask){
   const r=Math.hypot(dx-sx,dy-sy)
   const iris=clamp((9.7-r)/1.3)
   const u=x-sx,v=y-sy
   const a=Math.floor(u),b=Math.floor(v),fx=u-a,fy=v-b
   const dest=(y*160+x)*4,src=(b*160+a)*4
   for(let c=0;c<3;c++){
    const j=src+c
    const sample=(original[j]*(1-fx)+original[j+4]*fx)*(1-fy)+(original[j+640]*(1-fx)+original[j+644]*fx)*fy
    const white=(c===0?199:c===1?183:162)*brightness
    const rim=clamp((Math.abs(dy-sy)-3)/2)
    const color=white*(1-iris)+iris*(Math.min(sample,105)*(1-rim)+[49,33,26][c]*rim)
    rgba[dest+c]=Math.round(original[dest+c]*(1-alpha)+color*alpha)
   }
  }
  return rgba
 }
}
// Horizontal sections of a photo-textured bust. Coordinates in portrait pixels.
// Rasterize a lighter version of the same head on devices without WebGL.
function softwareHead(canvas,texture){
 const size=256
 canvas.width=canvas.height=size
 const ctx=canvas.getContext('2d')
 ctx.drawImage(texture,0,0,size,size)
 const source=new Uint32Array(ctx.getImageData(0,0,size,size).data.buffer)
 const output=ctx.createImageData(size,size),pixels=new Uint32Array(output.data.buffer)
 const {vertices:v,indices:idx}=portraitMesh(96,90)
 const p=new Float32Array(v.length),depth=new Float32Array(size*size)
 return (horizontal,vertical,bx,by,patch)=>{
  const eyes=new Uint32Array(patch.buffer)
  depth.fill(-1000);pixels.fill(0)
  for(let i=0;i<v.length;i+=7){
   const w=v[i+5],lean=v[i+6]
   const yaw=horizontal*.32*w+bx*.14*(1-w),pitch=vertical*.19*w+by*.08*(1-w)
   const x=v[i]-327,y=v[i+1]-221,z=v[i+2]-12
   const q=z*Math.cos(yaw)-x*Math.sin(yaw)
   p[i]=(x*Math.cos(yaw)+z*Math.sin(yaw)+327+bx*lean*21)*.4
   p[i+1]=(y*Math.cos(pitch)+q*Math.sin(pitch)+221+lean*(by*9+bx*x*.033))*.4
   p[i+2]=q*Math.cos(pitch)-y*Math.sin(pitch)
  }
  for(let i=0;i<idx.length;i+=3){
   const a=idx[i]*7,b=idx[i+1]*7,c=idx[i+2]*7
   const ax=p[a],ay=p[a+1],dx=p[b]-ax,dy=p[b+1]-ay,ex=p[c]-ax,ey=p[c+1]-ay
   const det=dx*ey-dy*ex
   if(det<=0)continue
   const right=Math.min(255,ax+Math.max(0,dx,ex)),bottom=Math.min(255,ay+Math.max(0,dy,ey))
   const left=Math.max(0,Math.ceil(ax+Math.min(0,dx,ex)))
   for(let y=Math.max(0,Math.ceil(ay+Math.min(0,dy,ey)));y<=bottom;y++)
   for(let x=left;x<=right;x++){
    const l=((x-ax)*ey-(y-ay)*ex)/det,m=((y-ay)*dx-(x-ax)*dy)/det
    if(l<-.00001||m<-.00001||l+m>1.00001)continue
    const n=1-l-m,k=y*size+x,z=p[a+2]*n+p[b+2]*l+p[c+2]*m
    if(z<=depth[k])continue
    const u=Math.min(255,Math.round((v[a]*n+v[b]*l+v[c]*m)*.4))
    const t=Math.min(255,Math.round((v[a+1]*n+v[b+1]*l+v[c+1]*m)*.4))
    if(t>=73&&t<=87&&u>=111&&u<=177){
     const ex=Math.floor(v[a]*n+v[b]*l+v[c]*m)-280
     const ey=Math.floor(v[a+1]*n+v[b+1]*l+v[c+1]*m)-184
     pixels[k]=ex>=0&&ex<160&&ey>=0&&ey<32?eyes[ey*160+ex]:source[t*size+u]
    }else pixels[k]=source[t*size+u]
    depth[k]=z
   }
  }
  ctx.putImageData(output,0,0)
 }
}
function portraitMesh(cols=192,rows=180){
 const vertices=[],indices=[]
 const bell=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2))
 const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
 // y, centre, outer hair radius, facial radius, forward depth
 const profile=[[0,330,4,2,0],[12,329,37,16,12],[36,327,78,48,40],[85,328,120,81,82],[142,329,150,102,104],[195,324,168,103,111],[244,312,196,99,116],[278,310,202,94,113],[312,313,198,81,106],[339,315,205,60,99],[355,317,213,43,77],[375,319,215,39,41],[410,321,231,46,30],[450,321,276,56,24],[510,320,310,60,15],[640,320,320,65,6]]
 for(let j=0;j<=rows;j++){
  const y=640*j/rows
  const k=Math.max(1,profile.findIndex(r=>r[0]>=y)),a=profile[k-1],b=profile[k]
  const [,cx,r,w,d]=a.map((v,i)=>v+(b[i]-v)*(y-a[0])/(b[0]-a[0]))
  for(let i=0;i<=cols;i++){
   const theta=(i/cols-.5)*Math.PI,front=Math.cos(theta),x=cx+r*Math.sin(theta)
   const u=x-349,v=y-205
   let z=front*(Math.min(135,r*.87))
   if(front>0){
    const base=front*Math.min(r*.6,72)
    const facial=d*Math.sqrt(Math.max(0,1-(u/(w*1.34))**2))
    const weight=smooth((1.3-Math.abs(u)/w)/.56)*smooth((y-38)/68)*smooth((389-y)/44)
    z=base+(facial-base)*weight
    z+=14*bell(u-9,v-4,15,36)+28*bell(u-12,v-33,18,17)
    z+=9*bell(u-9,v-44,31,9)+8*bell(u-6,v-79,41,15)+11*bell(u-5,v-123,34,20)
    for(const side of [-1,1]){
     z+=10*bell(u-side*56,v-32,34,27)-10*bell(u-side*46,v+5,29,15)
     z+=6*bell(u-side*46,v+34,34,13)
    }
    z+=17*bell(x-214,y-160,46,95)+19*bell(x-455,y-183,35,99)
    z+=11*bell(x-194,y-361,52,103)+13*bell(x-435,y-351,53,89)
   }
   const head=1-smooth((y-330)/155),hair=1-smooth((y-275)/215)
   const skin=smooth((118-Math.abs(u))/35)
   const weight=skin*head+(1-skin)*hair*.72
   // The upper body leans around a pivot below the shoulders.
   const lean=1-smooth((y-375)/290)*.92
   vertices.push(x,y,z,x/640,y/640,weight,lean)
   if(i<cols&&j<rows){
    const n=j*(cols+1)+i
    indices.push(n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1)
   }
  }
 }
 return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)}
}
function initPortrait(){
 const face=$('#face'),pic=face.querySelector('img')
 face.style.borderRadius='22%';face.style.overflow='hidden'
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=360
 canvas.style.cssText='inset:0;width:100%;height:100%;opacity:0;pointer-events:none'
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true})
 const program=gl?.createProgram()
 function shader(kind,source){
  const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 function gpu(texture){
  shader(gl.VERTEX_SHADER,`
   attribute vec3 pos;attribute vec2 uv;attribute float weight,lean;uniform vec2 body;
   uniform mediump vec2 gaze;varying mediump vec2 tex;
   void main(){
    float yaw=gaze.x*.32*weight+body.x*.14*(1.-weight);
    float pitch=gaze.y*.19*weight+body.y*.08*(1.-weight);
    vec3 p=pos-vec3(327.,221.,12.);
    vec3 q=vec3(cos(yaw)*p.x+sin(yaw)*p.z,p.y,cos(yaw)*p.z-sin(yaw)*p.x);
    vec3 v=vec3(q.x,cos(pitch)*q.y+sin(pitch)*q.z,cos(pitch)*q.z-sin(pitch)*q.y);
    v.xy+=lean*vec2(body.x*21.,body.y*9.+body.x*p.x*.033);
    gl_Position=vec4((v.x+7.)/320.,-(v.y-99.)/320.,-v.z/320.,1.);
    tex=uv;
   }`)
  shader(gl.FRAGMENT_SHADER,`
   precision mediump float;uniform sampler2D photo;uniform mediump vec2 gaze;
   varying mediump vec2 tex;
   void main(){
    vec4 c=texture2D(photo,tex);
    if(c.a<.12)discard;
    gl_FragColor=c;
   }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const mesh=portraitMesh()
  function buffer(kind,data){gl.bindBuffer(kind,gl.createBuffer());gl.bufferData(kind,data,gl.STATIC_DRAW)}
  buffer(gl.ARRAY_BUFFER,mesh.vertices);buffer(gl.ELEMENT_ARRAY_BUFFER,mesh.indices)
  for(const [name,size,offset] of [['pos',3,0],['uv',2,12],['weight',1,20],['lean',1,24]]){
   const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,28,offset)
  }
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  for(const prop of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,prop,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
  gl.enable(gl.DEPTH_TEST)
  gl.frontFace(gl.CW);gl.enable(gl.CULL_FACE)
  const body=gl.getUniformLocation(program,'body')
  const gaze=gl.getUniformLocation(program,'gaze')
  return (x,y,bx,by,patch)=>{
   gl.texSubImage2D(gl.TEXTURE_2D,0,280,184,160,32,gl.RGBA,gl.UNSIGNED_BYTE,patch)
   gl.uniform2f(body,bx,by)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(gaze,x,y)
   gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0)
  }
 }
 function setup(texture){
  const render=gl?gpu(texture):softwareHead(canvas,texture)
  let x=0,y=0,tx=0,ty=0,bx=0,by=0,frame=0,last=0
  const eyes=eyePatch(texture)
  let gx=0,gy=0
  const draw=()=>render(x,y,bx,by,eyes(gx,gy))
  function animate(t){
   const dt=Math.min(45,t-(last||t-16))
   const gain=1-Math.exp(-dt/104),follow=1-Math.exp(-dt/145)
   const glance=1-Math.exp(-dt/42)
   gx+=(Math.tanh(tx*2.2)-gx)*glance;gy+=(Math.tanh(ty*2)-gy)*glance
   last=t;x+=(tx-x)*gain;y+=(ty-y)*gain
   bx+=(x-bx)*follow;by+=(y-by)*follow
   if(motion.matches)gx=gy=x=y=bx=by=0
   draw();frame=Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(tx-bx)+Math.abs(ty-by)>.002?requestAnimationFrame(animate):0
  }
  function aim(u,v){
   tx=motion.matches?0:u;ty=motion.matches?0:v
   if(!frame){last=0;frame=requestAnimationFrame(animate)}
  }
  function follow(e){
   if(modal.open)return
   const b=face.getBoundingClientRect()
   if(b.width)aim(Math.tanh((e.clientX-b.left-b.width/2)/b.width),Math.tanh((e.clientY-b.top-b.height*.39)/b.height))
  }
  const center=()=>aim(0,0)
  canvas.addEventListener('webglcontextlost',()=>{canvas.style.opacity=0;pic.style.opacity=1})
  face.append(canvas);draw()
  if(gl&&gl.getError()!==gl.NO_ERROR)return
  pic.style.opacity=0;canvas.style.opacity=1
  window.addEventListener('pointermove',follow,{passive:true})
  window.addEventListener('pointerdown',follow,{passive:true})
  window.addEventListener('pointerup',e=>{if(e.pointerType==='touch')center()})
  window.addEventListener('pointercancel',center)
  document.documentElement.addEventListener('pointerleave',center)
  window.addEventListener('blur',center);motion.addEventListener('change',center)
 }
 async function loadPhoto(){
  if(!pic.src.endsWith('.svg')){await pic.decode();return pic}
  const svg=await (await fetch(pic.src)).text()
  const url=new DOMParser().parseFromString(svg,'image/svg+xml').querySelector('image').getAttribute('href')
  if(!url.startsWith('data:image/webp;'))throw Error('Unexpected portrait format')
  const image=new Image()
  image.src=url;await image.decode();return image
 }
 loadPhoto().then(setup).catch(()=>{pic.style.opacity=1;canvas.style.opacity=0})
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
