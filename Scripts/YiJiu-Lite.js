// YiJiu Lite · Quantumult X
(function(){
 const policy=$environment.params;
 const title='常用服务查询';
 if(typeof policy!=='string'||!policy.trim())return $done({title,message:'请长按节点运行'});
 const sites=[
 ['ChatGPT','chatgpt.com/'],
 ['Claude','claude.ai/'],
 ['Gemini','gemini.google.com/'],
 ['Netflix','www.netflix.com/title/80018499'],
 ['YouTube','www.youtube.com/premium'],
 ['Disney+','www.disneyplus.com/'],
 ['TikTok','www.tiktok.com/']
 ];
 function status(r){
  const c=Number(r.statusCode), b=String(r.body||'');
  if(c===429)return '限流';
  if(/<title>\s*(Just a moment|Attention Required)|cf-chl-/i.test(b))return '需验证';
  if(/unsupported_country_region_territory|Premium is not available in your country/i.test(b)||
    ((c>=400||b.length<20000)&&/not available in (your|this) (country|region)/i.test(b)))return '地区受限';
  if(c===401||/accounts\.google\.com\/(v3\/)?signin|\/auth\/login/.test(r.url||''))return '需登录';
  if(c===403)return '拒绝访问';
  if(c>=300&&c<400)return '跳转';
  return c>=200&&c<300&&b.trim()?'可访问':'未确认';
 }
 const result=[];
 let done=false;
 function finish(){
  if(done)return;
  done=true;
  const lines=sites.map(([name],i)=>{
   const s=result[i]||'超时';
   const color=s==='可访问'?'#21936f':'#bc7727';
   return '<b>'+name+'</b>　<span style="color:'+color+'">'+s+'</span>';
  });
  const node=policy.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  $done({title,htmlMessage:'<p style="text-align:center;font-family:-apple-system,sans-serif;font-size:16px">'+lines.join('<br><span style="font-size:6px">&nbsp;</span><br>')+'<br><br><span style="font-size:13px;color:#85858b">'+node+' · 仅测网页</span></p>'});
 }
 setTimeout(finish,6500);
 Promise.all(sites.map(async ([name,path],i)=>{
  try{result[i]=status(await $task.fetch({url:'https://'+path,method:'GET',opts:{policy}}))}
  catch(e){result[i]=/timeout|timed out/i.test(String(e)+' '+(e&&e.error))?'超时':'请求失败'}
 })).then(finish,finish);
})();
