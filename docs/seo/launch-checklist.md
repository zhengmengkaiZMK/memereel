# MemeReel.io 上线前 SEO 与 GEO 回执

生产核对日期为 2026 年 12 月 1 日，分支为 `codex/memereel-seo`，基线为 `bf6fdd0`。预览使用本机 OpenNext Worker，监听回环地址，使用本地 D1、R2 和预览凭证。正式站归属以站长确认为准，目前使用 `https://www.memereel.io`。同名 `.net` 属他方，SEO 规则、品牌资料和跳转目的地均限 `.io`。

## 改动与逐项证据

| 状态 | 项目 | 证据与边界 |
| --- | --- | --- |
| 已改并验证 | 首页和目录 | 英文与中文的匿名源 HTML 均包含标题、产品流程和模板链接。目录用模板名称作链接，筛选、排序、空结果通过页面内状态呈现。 |
| 已改并验证 | 两个代表模板 | 正式 slug 带 `-ai-template`，详情地址保留。匿名 HTML 可读取样片性质、照片数量及规格、模板特有建议、生成前登录和积分规则、定价链接。 |
| 已改并验证 | `/trends` 和首页精选 | 中英文页和导航均改为编辑精选。`/trends` 有九条模板 Demo，按目录编排，标题、描述与正文均已同步。 |
| 已改并验证 | sitemap、规范网址、多语言 | 94 个正式 URL，经预览逐一以匿名 HTML 请求验证。每条返回 200，规范网址自指，英语、中文和 `x-default` 对应一致。网站不依据浏览器语言跳转。sitemap 去除了尚未审核的 CMS 内容和低独立性的工具入口，未填写未经核实的修改日期。 |
| 已改并验证 | 异常路径与私有站内入口 | 英中随机路径、无效模板 slug 都返回真实 404。匿名账号及后台入口跳转至登录，生成查询拒绝匿名访问，下载代理返回 401。用本地 R2 测试对象验证无签名、过期签名请求返回 404，有效签名返回 200，对象响应带私有缓存和禁止索引指令。生产 R2 管理域关闭且没有公有自定义域。 |
| 已改并验证 | 媒体与结构化数据 | 首页、目录、两个代表模板和编辑精选的英中共十页在 390 CSS px 的 Chrome 移动端仿真中播放成功。此轮本地抽检 CLS 为 0，生产真实用户性能仍待采样。修复正式站原有的主题初始化脚本异常，复测浏览器未报告此错误。两支卡片视频分别为 116,709 和 68,371 字节。站点标记与可见品牌一致，模板面包屑与可见导航对应。工具页的 Demo 保留为可播放媒体。 |
| 已改并验证 | 定价与隐私文案 | 核对积分报价、登录、失败或取消返还积分、可用的导出规格和站内历史记录。生产 R2 的 `input/` 前缀有 24 小时过期规则，取图签名有效期一小时。隐私页说明服务商保留设置独立，并给出数据查询或删除联系入口。 |
| 已改待线上验证 | Cloudflare 裸域收口 | [单步跳转规则](./cloudflare-redirect.json) 已备好，等待站长确认并应用。正式站实测如下。 |
| 未改及原因 | WAF、限速、缓存规则 | 可读 Worker 和 R2 配置。Zone 的 DNS 记录、规则、HTTPS、Bot 和限速面板 API 返回 403，需要站长核对控制台。公开 `robots.txt` 返回 200，通用组允许两类搜索爬虫读取公开页面。 |
| 未改及原因 | 已生成视频的供应商访问权限 | 站内访问需登录且任务查询校验所属账户。生产抽检一条 fal 成片，移除查询参数后，以匿名 HEAD 请求仍返回 `200 video/mp4`。这项是发布阻断。接入私有成片访问需要验证 fal ACL、现有历史和下载流程。完整链接未写入证据。 |
| 未改及原因 | 真实输入与生成结果配对 | 尚未提供确认可公开的输入及对应成片。页面当前清楚标为模板 Demo。站长确认授权后，把配对素材放在公开媒体的稳定路径，并说明使用的模板及输入。 |
| 未改及原因 | 实际抓取、索引、引用、推荐 | 待生产发布后分别验证。现有匿名测试无法证明真实爬虫到访。 |

### 生产域名与深链基线

下表为真实生产 HTTP 请求，测试未跟随重定向，不使用爬虫 User-Agent。请求包含一个正常首页、带 `utm_source` 的 Aura Farming 正式模板链接和一个随机不存在的路径。

| 请求入口 | 首页 | 正式模板深链 | 随机路径 |
| --- | --- | --- | --- |
| `https://www.memereel.io` | 200 | 200 | 404 |
| `https://memereel.io` | 8 秒超时 | 8 秒超时 | 8 秒超时 |
| `http://memereel.io` | 200 | 404 | 404 |
| `http://www.memereel.io` | 200 | 200 | 404 |

模板地址为 `/templates/aura-farming-ai-template?utm_source=seo-audit`，随机路径为 `/seo-audit-no-such-page-20261201`。HTTPS 正式站的两个代表模板英中均为 200。缺少 `-ai-template` 后缀的地址没有对应路由。

## 拟收录网址清单

表中的英文与中文使用各自的规范网址，前缀一律是 `https://www.memereel.io`。表中标明「是」的页面均在 sitemap 中。

| 页面类型 | 英文代表路径 | 中文代表路径 | 拟收录 | 规范网址与理由 |
| --- | --- | --- | --- | --- |
| 首页 | `/` | `/zh` | 是 | 各语言自指，解释并链接实际创作流程。 |
| 模板目录 | `/templates` | `/zh/templates` | 是 | 各语言自指，保留可抓取的模板名称链接。 |
| Aura Farming | `/templates/aura-farming-ai-template` | `/zh/templates/aura-farming-ai-template` | 是 | 各语言自指，含场景、照片要求、样片和排查建议。 |
| GTA 6 Jet Ski Dog | `/templates/gta-6-jet-ski-dog-ai-template` | `/zh/templates/gta-6-jet-ski-dog-ai-template` | 是 | 各语言自指，含单人照片要求和狗的角色限制。 |
| 其余现有模板 | `/templates/<slug>-ai-template` | `/zh/templates/<slug>-ai-template` | 是 | 双语详情已审核并通过匿名入口测试，逐页自指。 |
| 编辑精选 | `/trends` | `/zh/trends` | 是 | 各语言自指，公开精选 Demo 及正文。 |
| 定价 | `/pricing` | `/zh/pricing` | 是 | 各语言自指，公开积分套餐与计费说明。 |
| 隐私和条款 | `/privacy-policy`、`/terms-of-service` | `/zh/privacy-policy`、`/zh/terms-of-service` | 是 | 各语言自指，便于引用产品规则。 |
| 视频、图像工具 | `/ai-video-generator`、`/ai-image-generator` | `/zh/ai-video-generator`、`/zh/ai-image-generator` | 是 | 各语言自指，这些是与模板工作台不同的独立入口。 |
| 博客、文档、更新 | `/blog`、`/blog/plan-a-short-ai-scene`、`/docs`、`/updates` | 同路径加 `/zh` | 是 | 各语言自指，列入已复核的双语内容。 |
| 音乐、参考、AI 网红、订阅 | `/ai-music-generator`、`/reference-studio`、`/ai-influencer`、`/subscribe` | 同路径加 `/zh` | 否 | 自指并保留 `noindex,follow`。音乐等用途和内容需独立复核，订阅已有主定价页。入口可继续使用。 |
| CMS、博客分类与分页 | `/p/<slug>`、`/blog/category/<slug>`、`/blog?page=2` | 同路径加 `/zh` | 否 | 单独页面自指，博客查询参数回到同语言博客规范页。CMS 还没有每篇语言字段，需先复核内容与译文。 |
| 筛选、排序、站内搜索和空结果 | `/templates?category=dance&q=...` | 同路径加 `/zh` | 否 | 目录只按页面内状态筛选，参数组合不生成独立页面，空结果没有 URL。 |
| 归因参数 | `/templates/…?utm_source=…` | 同路径加 `/zh` | 否 | 同语言去参数规范化。跳转保留归因参数。 |
| 登录、后台、账户、任务和文件 | `/sign-in`、`/admin`、`/settings`、`/activity/ai-tasks`、`/api/…` | 页面加 `/zh`，API 统一 | 否 | 访问检查由身份、任务所有者或有效签名承担。公开登录页可读到 `noindex`。 |

## 站长确认与发布前阻断项

1. **统一正式地址。** 在 Cloudflare 的 `memereel.io` Zone 核对 DNS → Records 中裸域的代理状态，以及 SSL/TLS → Edge Certificates 中覆盖裸域和 `www` 的证书。确认 `www` 的 Worker 自定义域保持可用。到 Rules → Redirect Rules 创建单条动态规则，配置见 [规则文件](./cloudflare-redirect.json)。检查与已有跳转的执行顺序，可先用临时 `307` 验证，再设为 `308`。已有全局跳转若会制造多跳，仅在对应规则上作必要调整。每个 HTTP 和非 `www` 入口须一步到同路径、同查询参数的 HTTPS `www`，有效页最终 200、未知路径最终 404。[Cloudflare 动态重定向](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/settings/#dynamic-url-redirect)
2. **核对爬虫与边缘访问。** 在 Cloudflare 的 Security → Analytics/Events、WAF/Custom Rules、Rate Limiting 和 Bot 设置核对公开入站请求。先检查真实记录中的拦截原因。确需例外时，仅对公开落地页和经过验证的来源修改误拦规则。用 Cloudflare Verified Bots 加官方身份校验，Googlebot 核对官方 IP 或正反向 DNS，OAI-SearchBot 核对官方 IP 范围。User-Agent 只用于筛选候选记录。训练爬虫 GPTBot 的策略由站长确认，ChatGPT-User 另记为用户发起的访问。[验证 Google 爬虫](https://developers.google.com/crawling/docs/crawlers-fetchers/verify-google-requests) · [OpenAI 爬虫说明](https://developers.openai.com/api/docs/bots) · [OAI-SearchBot IP 范围](https://openai.com/searchbot.json)
3. **保留可审计字段。** 用 Zone 的安全事件排查拦截，查询成功访问时用可用的 HTTP 日志或 Logpush。限制到公开路径，只保留时间、无查询的路径、已验证类型、状态码、安全动作及原因。用来源 IP 完成验证后删去原始 IP。Worker 观测设置开启 `redact_query_string` 并用无害测试参数确认日志已省略 query。第三方分析设置需排除账户、历史、上传和签名路径。在 Clarity → Settings → Masking 遮蔽上传及成片容器，用测试素材复查录屏和网络请求。[Cloudflare HTTP 日志字段](https://developers.cloudflare.com/logs/logpush/logpush-job/datasets/zone/http_requests/) · [Worker 观测设置](https://developers.cloudflare.com/api/resources/workers/subresources/scripts/subresources/settings/methods/get/)
4. **关闭成片直链的匿名读取。** 先在隔离环境验证 fal 输出的私有 ACL。用受控的服务器读取或私有 R2，站内播放与下载校验任务所属用户，兼顾历史任务与失效链接。用授权测试素材复测所有者能播放和下载、匿名访客及另一账户失败、原始供应商 URL 拒绝匿名。旧结果须逐项决定保留迁移或过期清理，避免影响生成记录。若素材仍能匿名读取，继续阻止发布。[fal 对成片 URL 的说明](https://fal.ai/docs/documentation/model-apis/faq#are-generated-file-urls-public)
5. **确认对外信息和素材。** 核实 `support@memereel.io` 可收件及照片、成片和资料删除的正式政策。提供有授权的输入与实际输出配对。公开演示及社交账号只有在核对来源和授权后才列为官方资料。若以后恢复热榜，为每条核实来源原帖、平台、核验时间和用于排序的指标，将 Demo 保留为编辑内容。

## 重复测试、发布和回退

本机预览入口为 `http://127.0.0.1:8797`。可使用下面的命令重新验证。默认生产模式会验证三个非规范入口的单步永久跳转。

```sh
pnpm seo:check --base-url http://127.0.0.1:8797 --all-sitemap --skip-domain-redirects
pnpm seo:check --all-sitemap
```

发布前记录当前 Worker 版本和域名规则。确认本分支的预览验收通过，裸域与私有成片阻断已解决，再由站长批准发布。生产上线后先运行上述测试。若出现全站误禁、核心页不可访问、匿名能读私人媒体或裸域仍超时，停止上线或回到 Cloudflare Workers → Deployments 中之前记录的可用版本。域名规则单独回退，停用本次跳转或恢复经确认的安全配置，随后复查首页、深链、404、登录和生成入口。已被浏览器缓存的永久跳转不能通过 Worker 回退即时清除，可用新会话复测。

1. **Google 发现与收录。** 站长添加并通过 DNS TXT 验证 `memereel.io` 域名资源，在 GSC 提交正式 sitemap。对首页、目录和两个模板先做 URL 实时测试，再分别记录索引状态、提交的规范网址和 Google 选定的规范网址。按品牌词、品类词和模板词观察展现及点击。
2. **ChatGPT 搜索引用和推荐。** 在开启网页搜索的新对话固定语言和地区，逐题记录日期、问题、引用 URL、产品说法及准确性。品牌题为 `What is MemeReel, and what is its official website?`。引用题为 `How can I make an Aura Farming meme video from a photo?`。非品牌题为 `What tools can turn my photo into a short meme video using a template?`。把实际爬虫日志、回答引用、主动推荐以及引荐访问分别记录。[ChatGPT 搜索说明](https://help.openai.com/en/articles/9237897-chatgpt-search) · [Google AI 搜索技术要求](https://developers.google.com/search/docs/appearance/ai-features)
3. **站外资料。** 站长维护已确认的官方资料和社媒。创作者用有授权的真实样例，链接到对应的正式模板页面。
