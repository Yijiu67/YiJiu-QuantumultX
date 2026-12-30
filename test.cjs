const fs=require('fs'),vm=require('vm'),assert=require('assert');
for(const f of fs.readdirSync('Scripts')){
const src=fs.readFileSync('Scripts/'+f,'utf8');
for(const conf of ['Remote','Local'])assert(fs.readFileSync(conf+'.conf','utf8').includes(f));
for(const [statusCode,body,want] of [[200,'ok',''],[403,'','403'],[429,'','限流'],[200,'<title>Just a moment','需验证'],[451,'not available in your country','地区限制'],[0,'','超时']]){
let calls=0,done=0,wrong=false;
vm.runInNewContext(src,{$environment:{params:'大阪<A>'},$task:{fetch(q){calls++;if(q.opts.policy!=='大阪<A>')wrong=true;return statusCode?Promise.resolve({statusCode,body}):new Promise(()=>{})}},setTimeout(fn,t){if(!statusCode&&t===4200)queueMicrotask(fn)},$done(r){done++;assert(r.htmlMessage.includes(want)&&r.htmlMessage.includes('&lt;A&gt;'))}});
setImmediate(()=>{assert(calls&&!wrong);assert.equal(done,1);console.log(f,statusCode,want,'OK')});
}}
