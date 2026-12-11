# 星火 SPARK Backend

使用 **Express + mysql2 + JavaScript** 实现的作品集后端。

当前已实现：

- 邮箱 + 密码注册
- 邮箱验证
- 登录 / 登出
- 基于数据库 session 的登录态
- HttpOnly Cookie
- 当前用户查询
- 注册 / 登录 / 发信限流
- 请求参数校验
- CORS、Origin 校验、Helmet 安全头
- 后端内置登录 / 注册 / 账户 / 邮箱验证页面
- 邮箱验证码登录（QQ 邮箱 SMTP，未配置时控制台回退）

## 运行

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

生产模式：

```bash
npm start
```

默认地址：

```text
http://localhost:4000
```

健康检查：

```text
GET http://localhost:4000/api/health
```

## 内置认证页面（备用）

后端保留一套原生 HTML / CSS / JavaScript 认证页面，便于 API 调试或静态部署回退：

| 页面 | 地址 |
|---|---|
| 登录 | `http://localhost:4000/login` |
| 注册 | `http://localhost:4000/register` |
| 账户 | `http://localhost:4000/account` |
| 邮箱验证 | `http://localhost:4000/verify-email?token=...` |

前端项目已提供 `/login`、`/register`、`/account`、`/verify-email` 页面；邮件中的验证链接默认指向前端 `APP_ORIGIN`。

页面与 API 同源，登录 Cookie 会自动携带。页面包含星火粒子背景，视觉与作品集保持一致。

## 数据库迁移

执行：

```bash
docker exec -i mysql mysql --default-character-set=utf8mb4 -uroot -proot < sql/001_auth.sql
docker exec -i mysql mysql --default-character-set=utf8mb4 -uroot -proot < sql/002_login_codes.sql
docker exec -i mysql mysql --default-character-set=utf8mb4 -uroot -proot < sql/003_user_avatars.sql
docker exec -i mysql mysql --default-character-set=utf8mb4 -uroot -proot < sql/004_work_owners.sql
docker exec -i mysql mysql --default-character-set=utf8mb4 -uroot -proot < sql/005_work_prompts.sql
docker exec -i mysql mysql --default-character-set=utf8mb4 -uroot -proot < sql/006_social.sql
```

会新增：

- `users`
- `sessions`
- `email_verification_tokens`
- `email_login_codes`
- `users.avatar_url` 用户头像路径

## 环境变量

参考 `.env.example`：

```env
NODE_ENV=development
PORT=4000
APP_ORIGIN=http://localhost:3200,http://127.0.0.1:3200
PUBLIC_API_URL=http://localhost:4000

MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=root
MYSQL_DATABASE=spark_portfolio

SESSION_COOKIE_NAME=spark_session
SESSION_TTL_DAYS=30
VERIFICATION_TTL_HOURS=24
BCRYPT_ROUNDS=12

SMTP_HOST=smtp.qq.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-qq@qq.com
SMTP_PASS=你的-QQ-邮箱-SMTP-授权码
SMTP_FROM=星火 SPARK <your-qq@qq.com>

OTP_SECRET=replace-with-a-long-random-secret
OTP_TTL_MINUTES=10
OTP_MAX_ATTEMPTS=5
```

`.env` 已被 `.gitignore` 忽略。

## 接口

| 方法 | 路径 | 说明 |
|---|---|---|
| `GET` | `/api/health` | 健康检查 |
| `POST` | `/api/auth/register` | 注册并发送验证邮件 |
| `GET` | `/api/auth/verify-email?token=...` | 验证邮箱 |
| `POST` | `/api/auth/resend-verification` | 重新发送验证邮件 |
| `POST` | `/api/auth/login` | 密码登录并设置 Cookie |
| `POST` | `/api/auth/request-code` | 发送登录验证码 |
| `POST` | `/api/auth/login-code` | 使用邮箱验证码登录 |
| `PATCH` | `/api/auth/profile` | 修改显示名称 |
| `POST` | `/api/auth/avatar` | 上传或更换用户头像 |
| `DELETE` | `/api/auth/avatar` | 移除用户头像 |
| `POST` | `/api/auth/logout` | 登出并撤销 session |
| `GET` | `/api/auth/me` | 获取当前用户 |

### 注册

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Origin: http://localhost:3200" \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"TestPass123!","name":"Your Name"}'
```

未配置 QQ SMTP 时，验证链接会打印在后端终端：

```text
[email] 星火 SPARK — 邮箱验证
Link: http://localhost:3200/verify-email?token=...
```

### 验证邮箱

```bash
curl "http://localhost:4000/api/auth/verify-email?token=..."
```

### 登录

```bash
curl -c cookies.txt -X POST http://localhost:4000/api/auth/login \
  -H "Origin: http://localhost:3200" \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"TestPass123!"}'
```

### 当前用户

```bash
curl -b cookies.txt http://localhost:4000/api/auth/me
```

### 登出

```bash
curl -b cookies.txt -X POST http://localhost:4000/api/auth/logout \
  -H "Origin: http://localhost:3200"
```

## QQ 邮箱验证码登录

登录页默认提供“验证码登录”模式。

### 1. 开启 QQ 邮箱 SMTP

1. 登录 QQ 邮箱。
2. 进入“设置 → 账户”。
3. 找到 POP3/IMAP/SMTP/Exchange/CardDAV/CalDAV 服务。
4. 开启 SMTP 服务并生成授权码。

注意：`SMTP_PASS` 填的是 **QQ 邮箱授权码**，不是 QQ 登录密码。

### 2. 配置 `backend/.env`

```env
SMTP_HOST=smtp.qq.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-qq@qq.com
SMTP_PASS=你的-QQ-邮箱-SMTP-授权码
SMTP_FROM=星火 SPARK <your-qq@qq.com>
```

修改后重启后端：

```bash
npm start
```

如果没有填写 `SMTP_PASS`，系统会自动回退到控制台模式，验证码会打印在后端终端。

### 3. 使用方式

1. 打开 `http://localhost:4000/login`。
2. 默认进入“验证码登录”。
3. 输入 QQ 邮箱。
4. 点击“发送验证码”。
5. 输入 6 位验证码并登录。

验证码规则：

- 6 位数字
- 10 分钟有效
- 最多尝试 5 次
- 同一时间只保留最新验证码
- 请求和登录均有独立限流

## 作品 API

| 方法 | 路径 | 说明 |
|---|---|---|
| `GET` | `/api/works` | 获取全部已发布作品 |
| `GET` | `/api/works/:slug` | 获取单件作品详情 |
| `POST` | `/api/works` | 上传作品，必须登录 |
| `DELETE` | `/api/works/:slug` | 删除自己上传的作品 |

`POST /api/works` 使用 `multipart/form-data`：

- `cover`：图像 / 系列作品的封面图，必填，JPG / PNG / WebP，最大 10MB；视频作品可不传
- `video`：影像作品的视频文件，MP4 / WebM，最大 100MB；如果未传 `cover`，服务端会用 FFmpeg 自动截取视频画面作为封面
- `media`：图像 / 系列作品可选，最多 12 张作品图片；视频作品不需要
- `title`、`year`、`type`、`aspect`、`summary`：必填
- `slug`、`titleEn`、`description`、`prompt`、`tags`、`tools`、`featured`、`credits`、`coverAlt`：可选

示例：

```bash
curl -X POST http://localhost:4000/api/works \
  -b cookies.txt \
  -H "Origin: http://localhost:3200" \
  -F "title=新作品" \
  -F "year=2025" \
  -F "type=image" \
  -F "aspect=landscape" \
  -F "summary=作品摘要" \
  -F "description=第一段\n第二段" \
  -F "tags=生成图像, 系列" \
  -F "tools=ComfyUI, Photoshop" \
  -F "featured=true" \
  -F "cover=@cover.jpg;type=image/jpeg"
```

上传文件保存到 `backend/uploads/works/`，通过 `/uploads/works/...` 访问。作品数据写入 `works`、`work_media`、`work_paragraphs`、`work_tags` 和 `work_tools`。`works.prompt` 保存生成提示词；视频作品使用 `work_media.kind = "video"`。视频封面由 FFmpeg 从视频中自动截取，不需要用户单独上传封面或作品图片。

`works.uploaded_by` 记录上传者。`DELETE /api/works/:slug` 只允许上传者本人调用；其他登录用户返回 `403`，未登录返回 `401`。

前端作品页已经从静态 `works.ts` 切换为读取该 API；后端不可用时会回退到内置静态作品。

## 作者与互动

| 方法 | 路径 | 说明 |
|---|---|---|
| `GET` | `/api/users/:id` | 作者公开资料与该作者的作品 |
| `GET` | `/api/users/:id/follow-state` | 当前用户是否已关注 |
| `POST` | `/api/users/:id/follow` | 关注作者，必须登录 |
| `DELETE` | `/api/users/:id/follow` | 取消关注 |
| `GET` | `/api/works/:slug/reactions` | 点赞数、收藏数与当前用户状态 |
| `POST` | `/api/works/:slug/like` | 点赞，必须登录 |
| `DELETE` | `/api/works/:slug/like` | 取消点赞 |
| `POST` | `/api/works/:slug/favorite` | 收藏，必须登录 |
| `DELETE` | `/api/works/:slug/favorite` | 取消收藏 |

相关表：

- `follows`
- `work_likes`
- `work_favorites`

## 用户头像

登录用户可以在账户页上传头像：

- 支持 JPG、PNG、WebP
- 单文件最大 2MB
- 文件保存在 `backend/uploads/avatars/`
- 头像 URL 写入 `users.avatar_url`
- 旧头像文件会在更换或移除时清理
- 静态访问路径：`/uploads/avatars/...`

`uploads/` 已被 `.gitignore` 忽略，不会进入 Git。

## 前端调用注意

前端使用 `fetch` 时必须带 Cookie：

```js
await fetch("http://localhost:4000/api/auth/login", {
  method: "POST",
  credentials: "include",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});
```

所有 `POST` 请求必须带合法 `Origin`，否则会被 CSRF 来源校验拒绝。

## 安全设计

- 密码使用 bcrypt（cost 12）哈希。
- session token 只存 SHA-256 哈希，不存明文。
- 验证 token 只存 SHA-256 哈希，不存明文。
- 登录态使用 `HttpOnly` Cookie，不进入 localStorage。
- 生产环境使用 `Secure` + `SameSite=None` Cookie。
- 注册、登录、重发验证邮件均有独立限流。
- 统一错误结构：

```json
{
  "error": {
    "code": "EMAIL_NOT_VERIFIED",
    "message": "请先完成邮箱验证"
  }
}
```

## 当前限制

- QQ SMTP 需要你填写邮箱授权码；未配置时会回退到控制台验证码。
- 尚未实现忘记密码 / 重置密码。
- 前端已接入登录、注册、账户和邮箱验证页面；后端保留同源认证页面作为备用。
- `allowPublicKeyRetrieval` 为本地 MySQL 开发连接设置，生产环境建议使用 TLS 或受信任 RSA 公钥。
