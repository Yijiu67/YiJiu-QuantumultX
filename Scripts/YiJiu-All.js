// YiJiu QX 2.2 | standalone interaction
(function(){
const groups=[
 [
  [
   "Cloudflare 出口",
   "https://www.cloudflare.com/cdn-cgi/trace"
  ],
  [
   "IP 信息",
   "https://ipapi.co/json/"
  ]
 ],
 [
  [
   "ChatGPT",
   "https://chatgpt.com/"
  ],
  [
   "OpenAI API",
   "https://api.openai.com/v1/models"
  ],
  [
   "Claude",
   "https://claude.ai/"
  ],
  [
   "Gemini",
   "https://gemini.google.com/"
  ],
  [
   "AI Studio",
   "https://aistudio.google.com/"
  ],
  [
   "NotebookLM",
   "https://notebooklm.google.com/"
  ],
  [
   "Copilot",
   "https://copilot.microsoft.com/"
  ],
  [
   "Grok",
   "https://grok.com/"
  ],
  [
   "Perplexity",
   "https://www.perplexity.ai/"
  ],
  [
   "GitHub Copilot",
   "https://github.com/features/copilot"
  ],
  [
   "Sora",
   "https://sora.com/"
  ],
  [
   "Google Labs",
   "https://labs.google/"
  ]
 ],
 [
  [
   "Netflix 片页",
   "https://www.netflix.com/title/80018499"
  ],
  [
   "YouTube Premium",
   "https://www.youtube.com/premium"
  ],
  [
   "Disney+",
   "https://www.disneyplus.com/"
  ],
  [
   "Spotify",
   "https://open.spotify.com/"
  ],
  [
   "TikTok",
   "https://www.tiktok.com/"
  ],
  [
   "Prime Video",
   "https://www.primevideo.com/"
  ],
  [
   "Apple TV+",
   "https://tv.apple.com/"
  ],
  [
   "HBO Max",
   "https://www.hbomax.com/"
  ],
  [
   "Hulu",
   "https://www.hulu.com/"
  ],
  [
   "Twitch",
   "https://www.twitch.tv/"
  ],
  [
   "Crunchyroll",
   "https://www.crunchyroll.com/"
  ],
  [
   "DAZN",
   "https://www.dazn.com/"
  ],
  [
   "Discovery+",
   "https://www.discoveryplus.com/"
  ],
  [
   "Paramount+",
   "https://www.paramountplus.com/"
  ]
 ],
 [
  [
   "ABEMA",
   "https://abema.tv/"
  ],
  [
   "TVer",
   "https://tver.jp/"
  ],
  [
   "U-NEXT",
   "https://video.unext.jp/"
  ],
  [
   "DMM",
   "https://www.dmm.com/"
  ],
  [
   "Niconico",
   "https://www.nicovideo.jp/"
  ],
  [
   "Rakuten TV",
   "https://tv.rakuten.co.jp/"
  ],
  [
   "NHK ONE",
   "https://www.web.nhk/"
  ],
  [
   "Yahoo Japan",
   "https://www.yahoo.co.jp/"
  ],
  [
   "LINE MUSIC",
   "https://music.line.me/"
  ]
 ],
 [
  [
   "Google",
   "https://www.google.com/generate_204"
  ],
  [
   "Cloudflare",
   "https://www.cloudflare.com/cdn-cgi/trace"
  ],
  [
   "ChatGPT",
   "https://chatgpt.com/robots.txt"
  ],
  [
   "GitHub",
   "https://github.com/robots.txt"
  ],
  [
   "YouTube",
   "https://www.youtube.com/generate_204"
  ]
 ]
];
const list=[].concat.apply([],groups);
const policy=$environment.params;
if(typeof policy!=='string'||!policy.trim())return $done({title:'YiJiu',message:'请开启 QX 后从节点交互菜单运行'});
const start=Date.now(), rows=[];
let next=0,finished=false;
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function read(name,r,speed){
 const c=Number(r.statusCode),b=String(r.body||'');
 if(c===429)return '🟠 限流';
 if(/cf-chl-|<title>Just a moment|challenge-platform\/h\/b\/orchestrate|<title>Attention Required/i.test(b))return '🟠 需验证';
 if(c===401)return name==='OpenAI API'?'🟡 接口可达 · 需密钥':'🟡 需认证';
 if((c>=400||b.length<30000||name==='YouTube Premium')&&/unsupported_country_region_territory|not available in (your|this) (country|region|location)|unavailable in your (country|region)|日本国内でのみご利用/.test(b.toLowerCase()))return '🔴 检出地区限制提示';
 if(c===403)return '🟠 拒绝 403';
 if(c>=300&&c<400)return '🟡 跳转 '+c;
 if(!(c>=200&&c<300))return '⚪ HTTP '+(c||'未知');
 if(speed)return '🟢 '+c;
 if(name==='Cloudflare 出口'){
 const a=b.match(/^loc=([A-Z]{2})/m),d=b.match(/^colo=([A-Z]{3})/m);
 return a?'📍 '+a[1]+' · '+(d?d[1]:'未知机房'):'⚪ 格式变化';
 }
 if(name==='IP 信息'){
 const x=JSON.parse(b);
 if(!x.ip||x.error)return '⚪ 数据不足';
 const ip=x.ip.includes(':')?x.ip.split(':').slice(0,2).join(':')+'…':x.ip.split('.').slice(0,2).join('.')+'.*.*';
 return [ip,x.country_code,x.city,x.asn,x.org].filter(Boolean).join(' · ');
 }
 if(!b.trim())return '⚪ 空响应';
 if(/accounts\.google\.com\/(v3\/)?signin|\/auth\/login/.test(r.url||'')||/<title>\s*(sign in|log in|登录)/i.test(b))return '🟡 登录页';
 if(name==='YouTube Premium'){
 const m=b.match(/"GL"\s*:\s*"([A-Z]{2})"/);
 return '🟢 页面可达'+(m?' · GL '+m[1]:'');
 }
 if(name==='Netflix 片页')return /"@type"\s*:\s*"(Movie|TVSeries)"|data-uia="title-info/.test(b)?'🟢 识别到片页':'🟡 未确认片页';
 return '🟢 HTTP '+c;
}
function finish(){
 if(finished)return;
 finished=true;
 const lines=[],issues=new Map(),times=[],stats=[];
 const clean=s=>s.replace(/^(🟢|⚪|🟠|🟡|🔴|📍) /,'').replace('接口可达 · 需密钥','需密钥').replace('检出地区限制提示','地区限制');
 const sub=s=>'<span style="font-size:12px;color:#808692">'+esc(s)+'</span>';
 const section=s=>'<br><b>'+esc(s)+'</b>';
 const val=i=>rows[i]||'未完成';
 const addr=clean(val(1)).split(' · ');
 lines.push('<b>'+esc(policy)+'</b>　'+esc(clean(val(0))));
 lines.push(sub(addr.slice(0,4).join(' · ')));
 let i=2;
 groups.slice(1).forEach((group,g)=>{
 let ok=0;
 group.forEach(([name])=>{
 const r=val(i++);
 if(r.startsWith('🟢')){
 ok++;
 if(g===3){const m=r.match(/(\d+) ms$/);if(m)times.push(+m[1]);}
 }else{
 const reason=clean(r);
 if(!issues.has(reason))issues.set(reason,[]);
 issues.get(reason).push((g===3?'测速 ':'')+name.replace('Netflix 片页','Netflix'));
 }
 });
 if(g<3)stats.push(['AI','流媒体','日本'][g]+' '+ok+'/'+group.length);
 });
 lines.push(section('页面可达'),stats.join('　'));
 times.sort((a,b)=>a-b);
 const mid=Math.floor(times.length/2);
 const median=times.length?Math.round((times[mid]+times[times.length-1-mid])/2)+' ms':'暂无';
 lines.push('HTTP 中位耗时　<b>'+median+'</b> '+sub(times.length+'/5'));
 if(issues.size){
 lines.push(section('需要留意'));
 issues.forEach((names,reason)=>{
 let part='';
 names.forEach(n=>{
 if(part&&part.length+n.length>19){lines.push('<b>'+esc(reason)+'</b>　'+esc(part));part='';}
 part+=(part?' · ':'')+n;
 });
 lines.push('<b>'+esc(reason)+'</b>　'+esc(part));
 });
 }else lines.push('<br>服务与测速请求均可达');
 lines.push('<br>'+sub('已处理 '+rows.filter(Boolean).length+'/42  ·  '+((Date.now()-start)/1000).toFixed(1)+' 秒  ·  v2.2'));
 lines.push(sub('仅测公开响应，未验证登录或播放'));
 $done({title:'YiJiu · 节点概览',htmlMessage:'<div style="text-align:left;font-family:-apple-system,sans-serif;font-size:14px;line-height:1.4">'+lines.join('<br>')+'</div>'});
}
function fetchOne(url){
 return new Promise((resolve,reject)=>{
 setTimeout(()=>reject(new Error('timeout')),3200);
 $task.fetch({url,method:'GET',opts:{policy:policy},headers:{'Cache-Control':'no-cache'}}).then(resolve,reject);
 });
}
async function worker(){
 while(!finished&&next<list.length){
 const i=order[next++], pair=list[i], speed=i>=list.length-groups[4].length;
 {
 const t=Date.now();
 try{
 const r=await fetchOne(pair[1]);
 const ms=Date.now()-t;

 try{rows[i]=read(pair[0],r,speed)+(speed?' · '+ms+' ms':'')}catch(e){rows[i]='⚪ 解析失败'}
 }catch(e){
 rows[i]=/timeout|timed out/i.test(String(e)+' '+(e&&e.error))?'⚪ 超时':'⚪ 请求失败';

 }
 }
 }
}
const order=[];
for(let j=0;j<Math.max(...groups.map(g=>g.length));j++){
 let base=0;
 groups.forEach(group=>{if(j<group.length)order.push(base+j);base+=group.length});
}
setTimeout(finish,14500);
Promise.all(order.slice(0,6).map(()=>worker())).then(finish,finish);
})();
