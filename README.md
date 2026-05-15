# 在线海报设计器

一个用于创建、编辑和管理海报的全栈项目，支持可视化设计、海报数据保存，以及后端接口服务。

## 项目简介

本项目采用前后端分离架构：

- `client/`：前端编辑器，基于 `Vite + Vue + TypeScript + Tailwind CSS`
- `server/`：后端 API，基于 `Go + Gin + GORM + SQLite`

适合用于海报模板设计、素材编辑、项目演示和二次开发。

## 核心功能

- 海报编辑与预览
- 左侧面板分类管理
- 辅助对齐与吸附引导线
- 用户注册、登录
- 海报列表与详情获取
- 海报保存接口
- 预留 OSS/STS 与 AI 生图接口

## 技术栈

- 前端：Vue 3、TypeScript、Vite、Tailwind CSS
- 后端：Go、Gin、GORM
- 数据库：SQLite

## 目录结构

- `client/` 前端应用
- `server/` 后端服务

## 使用方式

### 1. 启动后端服务

先启动后端接口，供前端调用：

```bash
cd server
go mod tidy
go run main.go
```

后端默认运行在 `http://localhost:8080`。

### 2. 启动前端项目

再启动前端编辑器：

```bash
cd client
npm install
npm run dev
```

前端默认运行在 `http://localhost:5173`。

### 3. 访问编辑器

在浏览器中打开前端地址后即可开始使用：

- 注册或登录账号
- 进入海报编辑页面
- 拖拽或调整元素位置
- 使用吸附辅助线对齐内容
- 保存海报数据到后端

### 4. 打包部署

如果需要部署前端静态资源：

```bash
cd client
npm run build
```

构建后的 `dist` 目录可由 Go 服务托管。

## 环境变量配置

后端配置文件位于 `server/.env`。首次运行时，建议你按下面的字段检查并修改为自己的环境：

- `PORT`：后端端口，默认 `8080`
- `JWT_SECRET`：登录鉴权密钥，生产环境请改成强随机字符串
- `DB_PATH`：SQLite 数据库文件路径
- `STATIC_PATH`：前端打包产物目录，默认指向 `../client/dist`
- `DASHSCOPE_API_KEY`：AI 生图接口密钥
- `DASHSCOPE_IMAGE_MODEL`：AI 生图模型名，可保持默认值
- `OSS_REGION`：OSS 所在地域
- `OSS_BUCKET`：OSS Bucket 名称
- `STS_REGION`：STS 所在地域
- `OSS_ACCESS_KEY` / `OSS_SECRET_KEY`：服务端用于申请 STS 的 AK/SK
- `OSS_ROLE_ARN`：STS 角色 ARN
- `OSS_ROLE_SESSION_NAME`：会话名，可保持默认值
- `OSS_EXTERNAL_ID`：如角色策略要求，可按需填写

建议做法：

1. 先复制一份环境配置并保留在本地
2. 将密钥类变量替换为自己的值
3. 不要把真实密钥提交到仓库
4. 如果只本地调试，未用到的 OSS / AI 配置可以先不填

## 接口说明

- `POST /api/register`：用户注册，创建新账号
- `POST /api/login`：用户登录，返回登录态信息
- `GET /api/posters`：获取海报列表
- `GET /api/posters/:id`：获取指定海报详情
- `POST /api/posters/save`：保存海报内容
- `GET /api/oss/sts`：获取 OSS 临时凭证，用于前端直传或临时访问 OSS
- `POST /api/ai/generate-image`：根据提示词调用 AI 生成图片，并上传到 OSS，返回可访问链接
- `POST /api/oss/sign-url`：为已有 OSS 文件生成临时访问链接

## 备注

构建后可将 `client/dist` 作为静态资源目录，由 Go 服务统一托管。