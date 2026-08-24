import {json,gate,CORS} from "./_shared.js";
export const onRequestOptions=()=>new Response(null,{headers:CORS});
export async function onRequestPost(ctx){
  const [err,body]=await gate(ctx);if(err)return err;
  const env=ctx.env;
  if(!env.ELEVENLABS_API_KEY)return json({error:{message:"tts not configured"}},501);
  const fd=new FormData();fd.append("name",String(body.name||"TOWA").slice(0,60));
  for(const f of (body.files||[]).slice(0,10)){const b=await (await fetch(f.data)).blob();fd.append("files",b,f.name||"voice.webm")}
  const r=await fetch("https://api.elevenlabs.io/v1/voices/add",{method:"POST",headers:{"xi-api-key":env.ELEVENLABS_API_KEY},body:fd});
  return json(await r.json(),r.status);
}
