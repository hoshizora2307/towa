const CORS={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"POST,GET,OPTIONS","Access-Control-Allow-Headers":"Content-Type,Authorization"};
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{"Content-Type":"application/json",...CORS}});

export default{
  async fetch(req,env){
    if(req.method==="OPTIONS")return new Response(null,{headers:CORS});
    const url=new URL(req.url);
    if(req.method==="GET"&&url.pathname==="/")return json({app:"TOWA API",by:"MONDOCOLO STUDIO.",ok:true});
    const auth=(req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
    if(!env.APP_TOKEN||auth!==env.APP_TOKEN)return json({error:{message:"unauthorized"}},401);
    if(req.method!=="POST")return json({error:{message:"method"}},405);
    let body;try{body=await req.json()}catch(e){return json({error:{message:"bad json"}},400)}

    if(url.pathname==="/chat"){
      const allowed=["claude-sonnet-4-5","claude-opus-4-1","claude-haiku-4-5"];
      const model=allowed.includes(body.model)?body.model:"claude-sonnet-4-5";
      const messages=(body.messages||[]).slice(-24).map(m=>({role:m.role==="user"?"user":"assistant",content:String(m.content||"").slice(0,4000)})).filter(m=>m.content);
      if(!messages.length)return json({error:{message:"no messages"}},400);
      if(messages[0].role!=="user")messages.unshift({role:"user",content:"（会話の続き）"});
      const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},body:JSON.stringify({model,max_tokens:Math.min(+body.max_tokens||300,1024),system:String(body.system||"").slice(0,60000),messages})});
      const j=await r.json();
      return json(j,r.status);
    }

    if(url.pathname==="/tts"){
      if(!env.ELEVENLABS_API_KEY)return json({error:{message:"tts not configured"}},501);
      const vid=String(body.voice_id||"").replace(/[^\w-]/g,"");
      const text=String(body.text||"").slice(0,1000);
      if(!vid||!text)return json({error:{message:"voice_id and text required"}},400);
      const r=await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${vid}`,{method:"POST",headers:{"Content-Type":"application/json","xi-api-key":env.ELEVENLABS_API_KEY},body:JSON.stringify({text,model_id:"eleven_multilingual_v2",voice_settings:{stability:.5,similarity_boost:.8}})});
      if(!r.ok)return json({error:{message:"tts failed "+r.status}},502);
      return new Response(r.body,{headers:{"Content-Type":"audio/mpeg",...CORS}});
    }

    if(url.pathname==="/clone"){
      if(!env.ELEVENLABS_API_KEY)return json({error:{message:"tts not configured"}},501);
      const files=(body.files||[]).slice(0,10);
      const fd=new FormData();fd.append("name",String(body.name||"TOWA").slice(0,60));
      for(const f of files){const b=await (await fetch(f.data)).blob();fd.append("files",b,f.name||"voice.webm")}
      const r=await fetch("https://api.elevenlabs.io/v1/voices/add",{method:"POST",headers:{"xi-api-key":env.ELEVENLABS_API_KEY},body:fd});
      return json(await r.json(),r.status);
    }
    return json({error:{message:"not found"}},404);
  }
};
