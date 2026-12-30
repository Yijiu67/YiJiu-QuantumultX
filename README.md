# YiJiu · Quantumult X 节点检测 1.0

六个独立交互脚本。无需服务器、账号、密钥或 HTTPS 解密。只选一种配置方式，不要覆盖整份 QX 配置。

## GitHub 部署

1. 建立公开仓库 YiJiu-QuantumultX，分支 main。在电脑解压，打开 YiJiu 文件夹，把里面的 Scripts 文件夹及其他文件一起拖入 GitHub 上传区并提交。仓库首页应直接看到 Scripts，注意大写 S。
2. 用文本编辑器打开 Remote.conf，将所有 YOUR_USER 替换成 GitHub 用户名。仓库名或分支不同也要相应替换。用 Safari 打开第一条 https 链接（截至 .js），应显示代码或下载 JS，遇到 404 请检查路径与仓库可见性。
3. 备份当前 QX 配置，在配置编辑器搜索 [task_local]，已有此段就只粘贴六行 event-interaction 到该段内，否则追加整个片段。保存后开启 QX，长按具体节点，在交互菜单选择 YiJiu · 综合检测。先看弹窗顶部节点名称和 Cloudflare 地区，再按需单独查询。
4. 更新时在原路径替换脚本。仍读到旧版时可将配置 URL 的 main 改为新提交的完整 SHA。固定 SHA 也可避免分支后续变更影响本机。不要在公开仓库提交真实订阅、配置备份或凭据。

## 本地备用

将 Scripts 内六个 js 文件放入“我的 iPhone / Quantumult X / Scripts”或“iCloud 云盘 / Quantumult X / Scripts”。改用 Local.conf 片段，操作同上。若 GitHub Raw 无法访问，可以先用此方式。

## 读懂结果

- 综合抽查十项。AI 12 项、流媒体 14 项、日本 9 项分别检查公开入口。GitHub Copilot 检查产品页。OpenAI API 未带密钥，401 只能证明收到认证响应。
- 绿色代表收到成功响应或识别到页面特征。登录、验证和地区限制靠部分文字特征识别，页面改版、跳转、语言和反爬可能造成误判。Netflix 只检查单个片页，YouTube GL 是页面地区线索。无法确认付费资格、实际播放、对话权限或完整解锁。
- 出口信息向 Cloudflare 和 ipapi.co 发送请求，服务方可见出口 IP。弹窗遮盖部分地址。地区、机房和运营商来源不同，数据库可能有差异。无风险评分。综合检测只查 Cloudflare。各入口服务同样可见请求来源。
- 请求耗时为五个小型 HTTP 请求的单次计时，含连接及响应，受缓存与并发影响。没有带宽、丢包或 ICMP 测试。
- 四个并发任务，单次等待约 4.2 秒，网络错误、超时和 5xx 在时间允许时重试一次（↻）。约 12.5 秒统一收尾，QX 自身也可能提前终止。超时等待不会取消底层请求。失败只代表本次未取得有效结果。部分首页体积较大，建议按需运行。
- 本机可选测试：安装 Node.js 后在仓库根目录运行 node test.cjs。使用模拟数据，不访问服务。QX 配置参考 https://github.com/crossutility/Quantumult-X/blob/master/sample.conf
