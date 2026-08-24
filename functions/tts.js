import {json,gate,CORS} from "./_shared.js";
export const onRequestOptions=()=>new Response(null,{headers:CORS});
export async function onRequestPost(ctx){
  const [err,body]=await gate(ctx);if(err)return err;
  const env=ctx.env;
  if(!env.ELEVENLABS_API_KEY)return json({error:{message:"tts not configured"}},501);
  const vid=String(body.voice_id||"").replace(/[^\w-]/g,"");
  const text=String(body.text||"").slice(0,1000);
  if(!vid||!text)return json({error:{message:"voice_id and text required"}},400);
  const r=await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${vid}`,{method:"POST",headers:{"Content-Type":"application/json","xi-api-key":env.ELEVENLABS_API_KEY},body:JSON.stringify({text,model_id:"eleven_multilingual_v2",voice_settings:{stability:.5,similarity_boost:.8}})});
  if(!r.ok)return json({error:{message:"tts failed "+r.status}},502);
  return new Response(r.body,{headers:{"Content-Type":"audio/mpeg",...CORS}});
}
