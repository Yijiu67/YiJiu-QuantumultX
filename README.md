# YiJiu Pro · Quantumult X 解锁查询

长按节点，选择「解锁查询」，一次检查 ChatGPT、Claude、Gemini、Grok、Netflix、YouTube Premium、Disney+ 和 TikTok 的公开页面。

## 安装

任选一种方式，避免重复添加。

- 在 QX 任务库导入 [TaskGallery-Pro.json](https://raw.githubusercontent.com/Yijiu67/YiJiu-QuantumultX/main/TaskGallery-Pro.json)，添加「解锁查询」。
- 或将下方一行追加到现有配置的 `[task_local]` 段。

```ini
event-interaction https://raw.githubusercontent.com/Yijiu67/YiJiu-QuantumultX/main/Scripts/YiJiu-Pro.js, tag=解锁查询, img-url=checkmark.seal.system, enabled=true
```

从旧版迁移时，移除旧的 YiJiu 任务，保留指向 `Scripts/YiJiu-Pro.js` 的一条即可。

## 结果说明

请求经选定节点发出。页面可达、片页可见和会员入口均不能证明实际登录、订阅或播放权限。国旗来自页面地区字段。遇到验证、超时或页面改版时可能无法判断。

运行 `node test.cjs` 可离线检查任务库、节点选择和弹窗。
