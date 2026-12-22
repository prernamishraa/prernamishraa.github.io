import {Chess} from './engine/chess.js'
const pieces={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'}
const labels={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'}
export function play(root){
 const $=s=>root.querySelector(s), board=$('#squares'),turn=$('#turn'),promote=$('#promote')
 const game=new Chess()
 let engine,selected,targets=[],watch,failed=false
 try{for(const move of JSON.parse(localStorage.getItem('prerna-game')||'[]'))game.move(move)}catch{game.reset()}
 const squares=Array.from({length:64},(_,i)=>{
  const name='abcdefgh'[i%8]+(8-Math.floor(i/8))
  const btn=document.createElement('button')
  btn.dataset.square=name
  btn.onclick=()=>choose(name)
  board.append(btn)
  return btn
 })
 function draw(){
  const moves=game.history({verbose:true}),last=moves.at(-1)
  $('#lastMove').textContent=last?'last move · '+last.san:'select a piece to start'
  turn.textContent=game.isCheckmate()?(game.turn()==='b'?'checkmate · you win!':'checkmate · bot wins'):game.isDraw()?(game.isStalemate()?'stalemate':'draw'):game.turn()==='b'?(failed?'bot unavailable':'thinking…'):(game.inCheck()?'check · your move':'your move · white')
  squares.forEach((btn,i)=>{
   const sq=btn.dataset.square,p=game.get(sq)
   btn.textContent=p?pieces[p.type]:''
   btn.className=[(i%8+Math.floor(i/8))%2?'dark':'light',p?.color||'',selected===sq?'chosen':'',targets.some(m=>m.to===sq)?'possible':'',last&&(sq===last.from||sq===last.to)?'recent':'',p?.type==='k'&&p.color===game.turn()&&game.inCheck()?'check':''].join(' ')
   btn.setAttribute('aria-label',sq+(p?' '+(p.color==='w'?'white ':'black ')+labels[p.type]:''))
  })
 }
 function move(m){
  game.move(m)
  promote.hidden=true;selected=null;targets=[]
  try{localStorage.setItem('prerna-game',JSON.stringify(game.history()))}catch{}
  draw();reply()
 }
 function choose(name){
  if(game.turn()!=='w'||game.isGameOver())return
  const dest=targets.filter(m=>m.to===name)
  if(dest.length===1)return move(dest[0])
  if(dest.length>1){
   promote.hidden=false
   promote.querySelectorAll('button').forEach(b=>b.onclick=()=>move(dest.find(m=>labels[m.promotion]===b.textContent)))
   return
  }
  promote.hidden=true
  selected=selected!==name&&game.get(name)?.color==='w'?name:null
  targets=selected?game.moves({square:selected,verbose:true}):[]
  draw()
 }
 function stop(){clearTimeout(watch);engine?.terminate();engine=null}
 function fail(){
  stop();failed=true;draw()
  if(game.turn()==='b'){
   turn.textContent=''
   const retry=document.createElement('button');retry.textContent='retry bot';retry.onclick=reply;turn.append(retry)
  }
 }
 function reply(){
  if(game.isGameOver()||game.turn()!=='b')return
  failed=false;draw()
  try{
   if(!engine){
    engine=new Worker('/engine/stockfish-17.1-lite-single-03e3232.js')
    engine.onerror=fail
    engine.onmessage=({data})=>{
     const m=/^bestmove ([a-h][1-8])([a-h][1-8])([qrbn]?)/.exec(data)
     if(!m||game.turn()!=='b')return
     clearTimeout(watch)
     move({from:m[1],to:m[2],promotion:m[3]||undefined})
    }
    engine.postMessage('uci')
    engine.postMessage('setoption name Skill Level value 20')
   }
   engine.postMessage('position startpos moves '+game.history({verbose:true}).map(m=>m.lan).join(' '))
   engine.postMessage('go movetime 1300')
   watch=setTimeout(fail,30000)
  }catch{fail()}
 }
 $('#newGame').onclick=()=>{
  stop();game.reset();selected=null;targets=[];promote.hidden=true;failed=false
  try{localStorage.removeItem('prerna-game')}catch{}
  draw()
 }
 draw();reply()
 return stop
}
