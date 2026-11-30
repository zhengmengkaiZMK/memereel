# MemeReel 迁移记录

日期 2026-11-30  
项目目录 `/Users/zmk/Documents/出海应用开发/MemeReel`  
生产主域名 `https://www.memereel.io`  
迁移来源为 ViralReel 工作区的已提交快照 `b233882`。MemeReel 有独立的 Git 历史。源文件工作区和线上服务保持原状。

## 内容与配置清理

| 项目 | 处置 |
| --- | --- |
| 模板与长尾 | 移除原有 `(home)` 路由组的 97 个页面入口（含旧首页和动态入口）、系列组件、内容目录、长尾表、别名和旧站 301／410 规则。MemeReel 访问无对应内容的 URL 时返回 404。 |
| 素材 | 移除旧 `public/templates` 的 658 个跟踪文件，原项目跟踪的 367 个视频均未带入。移除旧海报、预览图、博客素材、作者头像和产品截图。新站加入原创 MemeReel 标识和单张创意示意图。 |
| 编辑内容 | 移除原有 186 个中英文博客 MDX、旧写作主题及旧作者身份。用新的中英文文章、指南、发布日志、隐私与条款文本替代。 |
| 商务推广 | 清理旧促销、首页目录徽章、搜索提交密钥文件、IndexNow 工作流、旧 GA4/GTM/广告转化标识与 PVUV 项目标识。GA4、Google Ads、PVUV、广告及联盟集成本身可按新项目配置。 |
| 配置和数据 | 从已提交文件快照创建项目。未带入源项目的环境文件、数据库、Cloudflare 状态、会员、订单、积分、生成记录、第三方密钥和遥测身份。 |
| 发布相关 | 新 Git 初始提交包含清理后的源文件，原 Git 历史与远程地址未继承。Docker 镜像工作流改为手动运行。Cloudflare 配置声明 MemeReel 的独立 Worker、D1、R2 缓存和自定义域名。 |

## 基础能力

- Better Auth 登录、注册、邮件验证、Google OAuth 和 One Tap。中英文切换和可选的语言提示共用国际化路由。
- 管理后台、RBAC、用户、角色、权限、分类、API 密钥、文章／页面、订阅、订单、积分和 AI 任务管理。
- Stripe、Creem、PayPal 适配。订阅和一次性套餐共用服务器端报价。保留管理员对套餐价格、额度、积分汇率和按模型计费的控制。
- Resend 邮件、R2/S3 文件存储、图像／视频／音频上传、生成任务、轮询、回调、历史、分辨率权益、扣积分及失败退回。
- 模型适配和配置包括 media relay、task relay、fal、Replicate、Kie、Gemini、百度云等已有实现。模型名称、可见性和供应商最终以后台配置为准。
- 多视频 AI 的参考视频、音频、默认提示词、可用模型、默认模型和样本能力由 Reference Studio 承接。预留 7 个样本槽，每个槽可设置视频、标题、提示词、时长和照片数。用新素材配置后即可在创作页选择。可在 `src/shared/services/settings.ts` 注册新工作流，通过 `TemplateDef.family` 接入同一生成器。
- GA4、Google Ads 转化、AdSense、Clarity、Plausible、OpenPanel、Vercel Analytics、PVUV 抓取统计、Affonso、PromoteKit、Crisp 与 Tawk 适配及配置入口。
- 新首页及导航、图像／视频／参考视频工作室、定价和订阅、博客和指南使用 MemeReel 的视觉样式。共享认证、生成和后台表单继续负责原有交互。后台站点页面发布在 `/p/<slug>`，文章发布在 `/blog/<slug>`。

## SEO 和 GEO

- 生产站点链接统一使用 `https://www.memereel.io`。公开页面使用当前品牌的标题、描述、canonical、语言备选标签、Open Graph 与社交分享图。首页输出 MemeReel Organization／WebSite，文章输出 BlogPosting。
- 初始 sitemap 包含 26 个双语 URL，含 2 个语言版本的原创首篇文章。已发布的后台文章和站点页面支持加入 sitemap。
- `robots.txt` 指向新域名 sitemap。公开页面按常规爬取规则开放，账户、后台、积分、活动、认证及接口按路径限制或使用 noindex。
- `/llms.txt` 与 `/.well-known/llms.txt` 提供新品牌、生成方式、定价、指南和日志链接。旧系列内容、跨域重定向、旧验证标签、旧组织结构化数据和旧跟踪标识均已清理。
- 爬虫抓取、收录、引用和排序以生产部署后的平台结果为准。生产身份可用独立的 Google Search Console 属性核查。

## 上线接入

- **Cloudflare** · 为 MemeReel 创建 D1 和 R2 资源，替换 `wrangler.toml` 中全零 D1 ID，保留数据库绑定 `DB` 和缓存绑定 `NEXT_INC_CACHE_R2_BUCKET`。用 `wrangler d1 migrations apply DB --remote` 初始化表结构与权限定义。D1 的角色迁移只写基础角色与权限，不会给任何账户授予管理员权限。
- **首个管理员** · 用 MemeReel 账户注册后，通过数据库管理入口给已核对邮箱对应的用户分配 `super_admin`。本地 SQLite 用 `pnpm rbac:init --env=.env.local --admin-email=<你的邮箱>`。D1 生产由资源负责人通过 Cloudflare 管理或执行等价的 `user_role` 关联。
- **登录和邮件** · 设置新 `AUTH_SECRET`。Google OAuth 使用 `https://www.memereel.io/api/auth/callback/google`。在后台填入新项目的 Google 和 Resend 配置，并验证发信域与客服邮箱。
- **支付** · 在后台录入新的 Stripe 密钥，webhook 指向 `https://www.memereel.io/api/payment/notify/stripe`。启用计划并用测试模式验证结账、到账和订阅事件。定价初值沿用了框架的产品 ID、金额和积分额度，运营可从后台调整。
- **AI 与媒体** · 配置新的图像／视频模型和额度、用户生成素材存储域以及 Reference Studio 的新参考文件。新增 GA4、广告、联盟和客服的账号 ID 后再启用。Google Ads 的 GTM 和三个转化用途在构建时从 `.env.example` 列出的变量取值。
- **公开文本** · 上线前用实际运营主体、服务地区、联系方式和数据保留信息核定隐私说明、条款和发信邮箱。GitHub 地址和服务凭据由新项目负责人提供后再连接。

所有文件级增删改见 [migration-inventory.txt](migration-inventory.txt)。该记录位于源码根目录。

## 验收记录

| 验收 | 结果 |
| --- | --- |
| 依赖与构建 | 固定源项目使用的 pnpm 10.30.3，冻结锁文件安装成功。TypeScript 检查通过，Next.js 与 OpenNext Worker 构建完成，Worker 主处理文件约 19.4 MB。继承的 PayPal 代码包含一个重复 case 的构建提示。 |
| 数据库 | 已用全新的本地 SQLite 初始化表和 RBAC。Cloudflare 本地 D1 从两份迁移初始化 18 张业务表、29 项权限和 4 个角色。使用本地 Worker 成功注册用户。 |
| 认证、管理与 CMS | 本地测试了注册、登出、登录、普通用户／管理员访问差异、Google／Stripe／邮件／存储／模型／多视频配置页，以及通过后台发布页面并通过公开 URL 访问。 |
| 生成和积分 | 用本地模拟模型验证图像生成、异步视频任务、查询、扣积分和失败返还。重复查询失败任务时积分只退回一次。 |
| 界面 | Chrome 自动化渲染检查了桌面首页、视频工作室和定价页，以及中文移动首页。 |
| 搜索和 GEO | 8 项生产主域名测试通过。本地 Cloudflare Worker 中逐一验证 26 个 sitemap URL 的 HTTP 200、canonical、Open Graph 图片及可索引状态。robots 和两条 llms 入口均返回新站信息。抽查旧模板、旧博客和旧视频素材 URL 均为 404。 |
| 第三方联调 | 真实 Google OAuth、Stripe 付款、邮件投递、对象存储和生产模型需要新项目凭据。生产 DNS、域名部署、GitHub remote 和搜索平台验证处于待接入状态。 |

## 本地 AI 配置复用

从旧站生产 D1 读取 43 项 MemeReel 仍支持的 AI 设置，写入本地 SQLite。包含图像与视频中转、任务中转、fal.ai、百度云和 OpenRouter，以及相应的模型列表、开关和计费参数。通过本地配置接口验证模型列表已生效，密钥值存于本地数据库。存储、模板素材、支付、账户及生产部署需要各自的配置。此轮验收覆盖读写与前端配置加载。
