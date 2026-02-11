# 模拟人生（sim-life）SecondMe 登录示例

这是一个基于 Next.js 的示例网站，当前已实现：
- SecondMe OAuth 登录
- 拉取当前登录用户的个人信息（`/api/secondme/user/info`）

## 1. 配置环境变量

```bash
cp .env.local.example .env.local
```

然后在 `.env.local` 填入你在 SecondMe 开发者平台的应用配置。

关键项：
- `SECONDME_CLIENT_ID`
- `SECONDME_CLIENT_SECRET`
- `SECONDME_REDIRECT_URI`（默认 `http://localhost:3000/api/auth/callback`）

## 2. 启动项目

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

打开 `http://localhost:3000`。

## 3. 使用流程

1. 点击“使用 SecondMe 登录”
2. 完成授权后回跳到首页
3. 点击“获取个人信息”查看资料

## 4. 当前目录结构（核心）

- `src/app/api/auth/login/route.ts`：跳转到 SecondMe OAuth 授权地址
- `src/app/api/auth/callback/route.ts`：处理授权码并写入登录 Cookie
- `src/app/api/auth/logout/route.ts`：清理登录 Cookie
- `src/app/api/user/info/route.ts`：读取用户信息
- `src/lib/secondme.ts`：SecondMe OAuth 与 API 调用封装
- `prisma/schema.prisma`：用户与 token 持久化模型
- `src/lib/prisma.ts`：Prisma Client 单例

## 路由说明

- `GET /api/auth/login`：跳转到 SecondMe 授权页
- `GET /api/auth/callback`：用 `code` 换 token，并写入 HttpOnly Cookie
- `POST /api/auth/logout`：清理本地登录 Cookie
- `GET /api/user/info`：读取 Cookie 中 token 并代理调用 SecondMe 用户信息接口
- `GET /api/user/local`：读取数据库中持久化的当前用户记录

## 数据库存储说明

- 回调接口会在登录成功后尝试写入数据库（`users` 表）。
- 若未配置 `DATABASE_URL`，系统会跳过数据库持久化，但 OAuth 登录和个人信息读取仍可用。

## 注意事项

- 生产环境请使用 HTTPS，并确保回调地址与 SecondMe 应用配置一致。
- 本项目按 SecondMe 统一响应格式处理：`{ code, data }`。
