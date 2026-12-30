// YiJiu QX 1.0 | standalone interaction
(function(){
const mode='Media', list=[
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
];
const policy=$environment.params;
if(typeof policy!=='string'||!policy.trim())return $done({title:'YiJiu',message:'请开启 QX 后从节点交互菜单运行'});
const start=Date.now(), rows=[], speed=mode==='Speed';
let next=0,finished=false;
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function read(name,r){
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
 const lines=list.map((a,i)=>'<b>'+esc(a[0])+'</b>　'+esc(rows[i]||'⚪ 未完成'));
 $done({title:'YiJiu · '+'流媒体',htmlMessage:'<center>'+esc(policy)+'<br>────────────<br>'+lines.join('<br>')+'<br>────────────<br>'+((Date.now()-start)/1000).toFixed(1)+' 秒 · '+(speed?'HTTP 耗时，含连接及响应':'仅检测公开响应，未验证账号或播放')+'</center>'});
}
function fetchOne(url){
 return new Promise((resolve,reject)=>{
 setTimeout(()=>reject(new Error('timeout')),4200);
 $task.fetch({url,method:'GET',opts:{policy:policy},headers:{'Cache-Control':'no-cache'}}).then(resolve,reject);
 });
}
async function worker(){
 while(!finished&&next<list.length){
 const i=next++, pair=list[i];
 for(let n=0;n<2&&!finished;n++){
 const t=Date.now();
 try{
 const r=await fetchOne(pair[1]);
 const ms=Date.now()-t;
 if(r.statusCode>=500&&!n&&Date.now()-start<7000)continue;
 try{rows[i]=read(pair[0],r)+(speed?' · '+ms+' ms':'')+(n?' ↻':'')}catch(e){rows[i]='⚪ 解析失败'}
 break;
 }catch(e){
 rows[i]=/timeout|timed out/i.test(String(e)+' '+(e&&e.error))?'⚪ 超时':'⚪ 请求失败';
 if(Date.now()-start>=7000)break;
 }
 }
 }
}
setTimeout(finish,12500);
Promise.all([worker(),worker(),worker(),worker()]).then(finish,finish);
})();
