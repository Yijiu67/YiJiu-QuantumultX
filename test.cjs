const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const src = fs.readFileSync('Scripts/YiJiu-Pro.js', 'utf8');
const {task} = require('./TaskGallery-Pro.json');
assert.equal(task.length, 1);
assert.equal(task[0].config, "event-interaction https://raw.githubusercontent.com/Yijiu67/YiJiu-QuantumultX/main/Scripts/YiJiu-Pro.js, tag=解锁查询, img-url=checkmark.seal.system, enabled=true");
for (const [statusCode, body, want] of [
  [200, 'ok', '未确认'], [403, '', '拒绝访问'], [429, '', '限流'],
  [200, '<title>Just a moment</title>', '需验证'],
  [451, 'not available in your country', '地区受限'], [0, '', '超时']
]) {
  const params = '测试<A>';
  const calls = [], output = [], timers = [];
  vm.runInNewContext(src, {
    $environment: {params},
    $task: {fetch(q) {
      calls.push(q.opts.policy);
      return statusCode ? Promise.resolve({statusCode, body}) : new Promise(() => {});
    }},
    setTimeout(fn, ms) { timers.push({fn, ms}); },
    $done(r) { output.push(r); }
  });
  setImmediate(() => {
    timers.sort((a,b) => a.ms-b.ms).forEach(t => t.fn());
    assert.equal(calls.length, 8);
    assert(calls.every(x => x === params));
    assert.equal(output.length, 1);
    const html = output[0].htmlMessage;
    assert(html.includes(want) && html.includes('&lt;A&gt;'));
    assert.equal(html.split('<b>').length-1, 8);
    console.log(want, 'OK');
  });
}
