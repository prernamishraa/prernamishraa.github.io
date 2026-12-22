import {getDb} from "../../../db"
import {picks} from "../../../db/schema"
import {desc,lt} from "drizzle-orm"
const allowed=new Set(["https://prerna-mishra.com","https://www.prerna-mishra.com","https://prernamishraa.github.io"])
function cors(req:Request):Record<string,string>{
 const origin=req.headers.get("origin")||""
 return allowed.has(origin)?{"Access-Control-Allow-Origin":origin,"Vary":"Origin","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type"}:{"Vary":"Origin"}
}
const reply=(req:Request,value:unknown,status=200)=>Response.json(value,{status,headers:{"Cache-Control":"no-store",...cors(req)}})
export async function OPTIONS(req:Request){return new Response(null,{status:204,headers:cors(req)})}
export async function GET(req:Request){
 const before=Number(new URL(req.url).searchParams.get("before"))
 const rows=await getDb().select({id:picks.id,city:picks.city,place:picks.place,dish:picks.dish}).from(picks).where(before>0?lt(picks.id,before):undefined).orderBy(desc(picks.id)).limit(21)
 return reply(req,{items:rows.slice(0,20),more:rows.length>20})
}
export async function POST(req:Request){
 if(!req.headers.get('content-type')?.startsWith('application/json')||(req.headers.get('sec-fetch-site')==='cross-site'&&!allowed.has(req.headers.get('origin')||'')))return reply(req,{error:'Please submit from this page.'},403)
 const raw=await req.text()
 if(raw.length>1400)return reply(req,{error:'Please shorten your pick.'},400)
 let data
 try{data=JSON.parse(raw)}catch{return reply(req,{error:'Invalid pick.'},400)}
 const [city,place,dish]=['city','place','dish'].map(k=>typeof data?.[k]==='string'?data[k].trim().replace(/\s+/g,' '):'')
 if([city,place,dish].some((s,i)=>!s||s.length>[48,80,120][i]||/https?:|www\.|@|[<>]|\d{8}/i.test(s)))return reply(req,{error:'Enter a city, restaurant and dish without links or contact details.'},400)
 const key=JSON.stringify([city,place,dish]).toLowerCase()
 const result=await getDb().insert(picks).values({city,place,dish,key}).onConflictDoNothing().returning({id:picks.id})
 return result.length?reply(req,{ok:true},201):reply(req,{error:'That pick is already on the list.'},409)
}
