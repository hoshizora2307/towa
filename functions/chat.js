import {json,gate,CORS} from "./_shared.js";
export const onRequestOptions=()=>new Response(null,{headers:CORS});
export async function onRequestPost(ctx){
  const [err,body]=await gate(ctx);if(err)return err;
  const env=ctx.env;
  const allowed=["claude-sonnet-4-5","claude-opus-4-1","claude-haiku-4-5"];
  const model=allowed.includes(body.model)?body.model:"claude-sonnet-4-5";
  const messages=(body.messages||[]).slice(-24).map(m=>({role:m.role==="user"?"user":"assistant",content:String(m.content||"").slice(0,4000)})).filter(m=>m.content);
  if(!messages.length)return json({error:{message:"no messages"}},400);
  if(messages[0].role!=="user")messages.unshift({role:"user",content:"（会話の続き）"});
  const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},body:JSON.stringify({model,max_tokens:Math.min(+body.max_tokens||300,1024),system:String(body.system||"").slice(0,60000),messages})});
  return json(await r.json(),r.status);
}
