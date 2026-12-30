// YiJiu Pro | Quantumult X event-interaction | public pages only
(function () {
  const title = '🔎 节点解锁查询';
  const policy = $environment.params;
  if (typeof policy !== 'string' || !policy.trim())
    return $done({title, message:'请从节点菜单运行'});
  const start = Date.now();
  const sites = [
    ['ChatGPT','chatgpt.com/',4.35],
    ['Claude','claude.ai/',3.35],
    ['Gemini','gemini.google.com/app',3.45],
    ['Grok','grok.com/',2.3],
    ['Netflix','www.netflix.com/title/81280792',3.2],
    ['YouTube Premium','www.youtube.com/premium',8.75],
    ['Disney+','www.disneyplus.com/',3.95],
    ['TikTok','www.tiktok.com/',3.15]
  ];
  const results = [];
  let ended = false;
  const state = (text, ok=false, cc='') => ({text,ok,cc});
  const unknown = () => state('未确认');
  function region(cc) {
    if (!/^[A-Z]{2}$/.test(cc) || /^(XX|ZZ|EU|UN|AA|UK)$/.test(cc)) return '';
    return String.fromCodePoint(...Array.from(cc, c => c.charCodeAt(0)+127397));
  }
  function inspect(i,r) {
    const code=Number(r.statusCode), b=String(r.body||'');
    const url=String(r.url||'');
    const head=(b.match(/<title[^>]*>([^<]*)/i)||[])[1]||'';
    const visible=b.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
    if (code===429) return state('限流');
    if (/just a moment|attention required|verify you are human|security check|captcha/i.test(head) ||
        /cf-chl-|id=["']challenge-form|id=["']captcha-verify/i.test(b)) return state('需验证');
    if (/unsupported_country_region_territory|country_not_supported/i.test(b.slice(0,1600)) ||
        /(?:not (?:yet )?available|unavailable|not supported) in (?:your|this) (?:country|region|location)|所在地区暂不支持|当前地区不可用/i.test(visible))
      return state('地区受限');
    if (/^(登录|登入)/.test(head) || code===401 || /^https:\/\/(?:accounts\.google\.com|auth\.openai\.com|accounts\.x\.ai)\//i.test(url) ||
        /^https:\/\/[^/]+\/(?:auth\/)?(?:login|signin|sign-in)(?:[/?#]|$)/i.test(url) ||
        /^(?:log in|login|sign in|登录|登入)\b/i.test(head)) return state('需登录');
    if (code===403) return state('拒绝访问');
    if (code>=500 || !code) return state('失败');
    if (code!==200 || !b.trim()) return unknown();
    const host=sites[i][1].split('/')[0].replace(/^www\./,'');
    const finalHost=(url.match(/^https:\/\/([^/:?#]+)/i)||[])[1];
    if (finalHost && finalHost!==host && !finalHost.endsWith('.'+host)) return unknown();
    if (/not found|error|access denied|出了问题/i.test(head)) return unknown();
    const page = () => state('可访问',true);
    switch(i) {
      case 0: return /ChatGPT/i.test(head) && /(?:chatgpt\.com|oaiusercontent|oaistatic|__remixContext|__reactRouterContext)/i.test(b) ? page() : unknown();
      case 1: return /Claude/i.test(head) && /(?:claude\.ai|anthropic|claudeusercontent)/i.test(b) ? page() : unknown();
      case 2: return /Gemini/i.test(head) && /(?:gemini\.google\.com|BardChatUi|bard-web-client)/i.test(b) ? page() : unknown();
      case 3: return /Grok/i.test(head) && /(?:grok\.com|x\.ai|grokassets)/i.test(b) ? page() : unknown();
      case 4:
        if (!/Netflix/i.test(head)) return unknown();
        if (/only (?:watch |see )?Netflix (?:Originals|original titles)|仅可观看.{0,10}自制/i.test(visible)) return state('仅自制剧');
        if (/not available to watch in your country/i.test(visible)) return state('地区受限');
        return /"@type"\s*:\s*"(Movie|TVSeries)"|data-uia="title-info/.test(b) ? state('片页可见') : unknown();
      case 5: {
        const gl=(b.match(/"GL"\s*:\s*"([A-Z]{2})"/)||[])[1];
        if (!/YouTube/i.test(head) || !/YouTube Premium/i.test(visible)) return unknown();
        return /try (?:it )?free|get youtube premium|start (?:a |your )?free trial|免费试用|無料で試す|無料トライアル/i.test(visible)
          ? state('有入口',true,region(gl)) : state('页面可达',true,region(gl));
      }
      case 6:
        if (!/Disney\+|Disney Plus/i.test(head)) return unknown();
        if (/"inSupportedLocation"\s*:\s*false/.test(b)) return state('地区受限');
        if (/"inSupportedLocation"\s*:\s*true/.test(b)) return state('支持',true);
        return /disneyplus\.com|disney-plus/i.test(b) ? page() : unknown();
      case 7: {
        const raw=(b.match(/<script[^>]+id=["']__UNIVERSAL_DATA_FOR_REHYDRATION__["'][^>]*>([\s\S]*?)<\/script>/i)||[])[1];
        if (!raw) return unknown();
        try {
          const ctx=JSON.parse(raw).__DEFAULT_SCOPE__['webapp.app-context'];
          const flag=region(String(ctx.region||'').toUpperCase());
          return flag ? state('地区',true,flag) : unknown();
        } catch (_) {return unknown();}
      }
    }
    return unknown();
  }
  function probe(i,attempt=0) {
    return new Promise(resolve=>{
      let settled=false;
      function settle(value,retry) {
        if (settled || ended) return;
        settled=true;
        if (retry && !attempt && Date.now()-start<3500)
          setTimeout(()=>{if (!ended) resolve(probe(i,1));},180);
        else resolve(value);
      }
      setTimeout(()=>settle(state('超时'),false),i===6?4600:3950);
      Promise.resolve().then(()=>$task.fetch({
        url:'https://'+sites[i][1],method:'GET',opts:{policy}
      })).then(r=>{
        if (settled || ended) return;
        try {settle(inspect(i,r),[502,503,504].includes(Number(r.statusCode)));}
        catch (_) {settle(unknown());}
      },e=>settle(state(/timeout|timed out/i.test(String(e)+' '+(e&&e.error))?'超时':'失败'),true));
    });
  }
  const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  function finish() {
    if (ended) return;
    ended=true;
    const node=Array.from(policy.replace(/[\x00-\x1f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g,' ').trim());
    const short=node.slice(0,13).join('')+(node.length>13?'…':'');
    // Approximate SF text widths in em. Only inline rich text, no table or CSS layout engine.
    const lines=sites.map(([name,,width],i)=>{
      const r=results[i]||state('超时');
      const gap=Math.max(0.4,14.7-width-r.text.length-(r.cc?1.55:0));
      const pad='\u2003'.repeat(Math.floor(gap))+'\u200a'.repeat(Math.round((gap%1)*10));
      const color=r.ok?'#27876d':/受限|拒绝|失败/.test(r.text)?'#cc5353':'#bc7626';
      return '<b>'+name.replace(' ','&nbsp;')+'</b>'+pad+'<span style="color:'+color+'">'+r.text+(r.cc?'&nbsp;'+r.cc:'')+'</span>';
    });
    const space='<br><span style="font-size:9px">&nbsp;</span><br>';
    const rule='<br><span style="font-size:11px;color:#98a0ab">──────────────────</span><br>';
    const foot=escape(short)+' · '+((Date.now()-start)/1000).toFixed(2)+' 秒';
    const htmlMessage='<p style="font-family:-apple-system,sans-serif;font-size:15px;text-align:center">'+
      lines.slice(0,4).join(space)+rule+lines.slice(4).join(space)+
      '<br><br><span style="font-size:13px;color:#808894">'+foot+'</span></p>';
    $done({title,htmlMessage});
  }
  setTimeout(finish,5400);
  Promise.all(sites.map((_,i)=>probe(i).then(r=>{results[i]=r;}))).then(finish,finish);
})();
