export const CORS={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type,Authorization"};
export const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{"Content-Type":"application/json",...CORS}});
export async function gate(ctx){
  const {request,env}=ctx;
  const auth=(request.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
  if(!env.APP_TOKEN||auth!==env.APP_TOKEN)return[json({error:{message:"unauthorized"}},401)];
  let body;try{body=await request.json()}catch(e){return[json({error:{message:"bad json"}},400)]}
  return[null,body];
}
export const onRequestOptions=()=>new Response(null,{headers:CORS});
