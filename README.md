# AI 客服知识库 + 线索管理后台

一个面向中小企业的 AI 客服演示应用，用来展示“知识库问答 + 意向识别 + 留资线索 + 管理后台”的完整交付形态。Demo 默认使用本地模拟 AI，不需要真实 API Key 即可运行。

## 功能

- 公开演示页：展示服务价值，并提供浮动聊天窗口。
- AI 聊天窗口：基于知识库关键词匹配回答问题，无法确认时引导留资。
- 意向识别：根据价格、演示、电话、方案等购买信号标记高/中/低意向。
- 线索收集：访客留下姓名、邮箱、电话后生成线索和跟进建议。
- 管理后台：包含工作台、知识库、对话记录、线索管理、系统设置。
- 本地持久化：演示数据保存在浏览器 localStorage 中，方便无后端运行。

## 技术栈

- Vite + React + TypeScript
- React Router
- Tailwind CSS
- localStorage
- 本地模拟 AI 引擎

## 快速开始

```bash
npm install
npm run dev
npm run build
npm run preview
```

开发服务器默认地址：

```text
http://localhost:5173/
```

## 演示流程

1. 打开首页，点击“开始咨询”或右下角聊天按钮。
2. 输入类似“网站建设多少钱？”、“AI 客服怎么收费？”的问题。
3. 系统从种子知识库中匹配回答，并判断访客意向。
4. 对话达到配置轮次后，系统展示联系方式表单。
5. 提交姓名、邮箱、电话后，后台会出现新的线索。
6. 进入“管理后台”，查看工作台统计、对话记录、知识库和线索状态。

## 项目结构

```text
src/
  main.tsx                 应用入口，初始化种子数据
  App.tsx                  路由配置
  index.css                Tailwind 导入
  types.ts                 类型定义
  store.ts                 localStorage 状态管理和种子数据
  ai/engine.ts             模拟 AI、知识匹配、意向识别、跟进建议
  components/AdminLayout.tsx
  pages/Landing.tsx        公开演示页和聊天窗口
  pages/admin/Dashboard.tsx
  pages/admin/Knowledge.tsx
  pages/admin/Conversations.tsx
  pages/admin/Leads.tsx
  pages/admin/Settings.tsx
```

## 环境变量

`.env.example` 只用于展示未来接入真实模型时可能需要的配置。当前 Demo 不读取真实密钥即可完整运行。

安全说明：不要在前端或浏览器 localStorage 中保存真实生产 API Key。设置页中的 API Key 输入框仅作为演示占位，保存时不会持久化真实密钥。生产环境应通过后端代理保存密钥并调用 OpenAI、DeepSeek 等模型服务。

## 已知限制

- 数据存储在浏览器 localStorage 中，清除浏览器数据会丢失演示数据。
- AI 引擎是关键词匹配和规则判断，不是真实 NLP 或向量检索。
- 无用户认证和权限系统。
- 无多租户和多客服并发能力。
- 未集成微信、企业微信、飞书、CRM 或支付系统。

## 交付定位

这是一个适合获客展示的 MVP Demo。后续可扩展真实模型 API、后端数据库、登录权限、企业微信/飞书通知、CRM 同步和客户私有知识库导入。
