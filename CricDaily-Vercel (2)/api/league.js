export default async function handler(req,res){
 res.setHeader("Cache-Control","no-store")
 if(req.method!=="GET")return res.status(405).end()
 try{
 const r=await fetch("https://cricdaily-dcc-deli.salman237.chatgpt.site/api/league?id=dcc",{signal:AbortSignal.timeout(8000),redirect:'error'})
 if(!r.ok)throw Error()
 const {empty,rev,data}=await r.json()
 if(!empty&&!data?.teams)throw Error()
 res.status(200).json(empty?{empty:true,user:false}:{data,rev,edit:false,user:false})
 }catch{res.status(502).json({error:"Score feed unavailable"})}
}
