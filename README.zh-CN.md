# MemeReel

MemeReel 是一个中英文图像与短视频创作工作室，生产域名为 **www.memereel.io**。迁移记录、基础能力和部署交接见 [MIGRATION.md](MIGRATION.md)。

## 本地启动

1. 执行 `pnpm install --frozen-lockfile`，将 `.env.example` 复制为 `.env.local`。
2. 运行 `openssl rand -base64 48` 生成新的 `AUTH_SECRET` 并填写。将 `NEXT_PUBLIC_APP_URL` 设为本机开发地址。
3. 执行 `mkdir -p .local`、`pnpm db:push --env=.env.local` 和 `pnpm dev`。
4. 注册自己的邮箱账号后，在项目目录运行 `pnpm rbac:init --env=.env.local --admin-email=you@example.com`。重新登录即可进入 `/admin`。

## 从哪里添加功能

- **生成器** · 在 `src/shared/blocks/generator/` 查找通用图像、视频和音乐表单。参考视频工作流用 `src/shared/blocks/reference-studio/`，模型参数通过既有任务 API 提交。
- **新页面** · 代码页面放在 `src/app/[locale]/(landing)/`。后台「内容管理」也可发布页面与文章。文件版中英文内容保存在 `content/`。
- **模型与积分** · 管理后台可设置模型供应商、生成计费、套餐金额、配额和美元兑积分汇率。订阅、一次性套餐、订阅用户充值使用同一套订单和积分模型。
- **域名与配置** · 生产 canonical 用 `src/config/site-url.ts`，Cloudflare 绑定用 `wrangler.toml`。服务密钥放新环境，不写进 Git。
- **许可证** · 保留 ShipAny 许可和署名。源码仓库采用私有访问。详见 [LICENSE](LICENSE)。
