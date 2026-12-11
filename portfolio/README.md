# 星火 SPARK

AI 视觉作品集网站。深色私人放映室气质：作品在前，界面在后，首屏带有缓慢漂浮的星火粒子。项目使用 Next.js App Router、TypeScript strict 与 Tailwind CSS 4，全部媒体为本地文件。

## 运行

```bash
cd portfolio
npm install
npm run dev
```

打开 `http://localhost:3000`。

生产构建与启动：

```bash
npm run build
npm start
```

类型检查：

```bash
npm run typecheck
```

> 如果环境中 `NODE_ENV=production` 导致 devDependencies 未安装，请使用 `npm install --include=dev`。

## 路由

| 路由 | 内容 |
|---|---|
| `/` | 品牌、首屏、精选作品、方法、联系 |
| `/works` | 全部作品，支持 `?type=image`、`?type=video`、`?type=series` |
| `/works/[slug]` | 作品详情、作者信息、关注、点赞、收藏、分享；上传者本人可删除 |
| `/about` | 创作方法、工具、联系 |
| `/contact` | 联系页、项目询问表单、直接邮件入口 |
| `/login` | 邮箱验证码 / 密码登录 |
| `/register` | 邮箱注册与验证邮件 |
| `/account` | 当前账户、名称与头像设置、退出登录 |
| `/authors/[id]` | 作者资料、关注按钮与该作者上传的作品 |
| `/upload` | 登录后上传图像、影像与提示词；视频只需上传文件，封面自动截取 |
| `/verify-email` | 邮箱验证结果页 |
| 404 | 未匹配路径 |

筛选状态保存在 URL 中，刷新或分享后可回到同一视图。联系页表单不接后端，提交后会生成 `mailto:` 邮件草稿，不会上传表单内容。

## 替换站点信息

编辑 `src/data/site.ts`：

- `name` / `nameCn`：站点名与中文副标题
- `studio`：署名
- `email`：联系邮箱（页头、菜单、页脚、联系区共用）
- `year`：档案年份

## 新增或替换作品

1. 把媒体放入 `public/media/<slug>/`。图像支持 SVG / WebP / JPG，视频使用 MP4 + poster。
2. 在 `src/data/works.ts` 的 `works` 数组中加入对象，补齐 `slug`、标题、年份、类型、摘要、描述、工具、标签与 `media`。
3. 封面尺寸取 `media[0].width` / `height`；建议图像比例为 `4:5`（竖）、`16:10`（横）或 `1:1`（方）。
4. 视频需要 `poster`，并在 `media` 中使用 `kind: "video"`；卡片悬停预览会自动启用。
5. 运行 `npm run build` 确认类型与静态生成均通过。

媒体建议：单张图像不超过 1 MB，视频使用 H.264 / yuv420p、无声、5–8 秒循环，poster 与视频同尺寸。

## 工程结构

```text
portfolio/
├── public/media/                 # 作品图像、视频与 poster
├── src/app/                      # 路由、metadata、sitemap、robots
├── src/components/               # 布局、作品卡片、媒体、菜单
├── src/data/site.ts              # 站点身份
├── src/data/works.ts             # 作品数据
├── src/lib/                      # 格式化、站点 URL、className 工具
├── src/types/work.ts             # 作品与媒体类型
└── src/app/globals.css           # 设计 token 与组件样式
```

## 已包含

- 8 件作品：3 图像、3 影像、2 系列，全部为本地抽象素材。
- 作品筛选用服务端 URL 查询参数驱动，无需客户端状态。
- 视频卡片 300ms 静音预览，全站单实例，离屏/失焦暂停，移动端与减少动态模式不自动预览。
- 图片 lightbox：键盘左右切换、Esc 关闭、焦点锁定与关闭后归还。
- 响应式 390 / 768 / 1440，移动端全屏菜单。
- 每页 metadata、Open Graph、Twitter card、`sitemap.xml`、`robots.txt`；详情页输出 `CreativeWork` JSON-LD。

## 部署

项目可直接部署到 Vercel，或使用 Node 运行 `npm run build && npm start`。部署前设置：

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

用于 canonical、sitemap、robots 与 JSON-LD 的绝对地址。未设置时使用占位域名 `https://spark.example`。

登录、注册、账户与邮箱验证页面已接入独立后端。前端通过以下环境变量配置后端 API 地址：

```bash
NEXT_PUBLIC_AUTH_API_URL=http://localhost:4000
```

默认值为 `http://localhost:4000`。建议用 `http://localhost:3200` 访问前端，以保证跨端口 Cookie 正常发送。

## 已知边界

- 站点身份、邮箱与社交入口为占位内容，未提供真实姓名或客户信息。
- 作品与影像为自制抽象占位素材，不包含真实项目媒体。
- 作品列表与详情通过后端 `/api/works` 读取；上传作品需要登录。
- 未接入 CMS、支付、评论、搜索或分析埋点。
- 未配置 ESLint；构建会执行 TypeScript 类型检查。
- 不包含部署操作；需要在实际托管环境中执行。
