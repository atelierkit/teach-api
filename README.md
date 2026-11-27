# 教辅项目 · 后端（teach-api）

教辅项目的后端服务：**错题本**（采集 / 草稿 / 复习 / 掌握）、知识点、学习进度。

基于 [NestJS](https://nestjs.com) 12 构建，ESM + TypeScript，PostgreSQL + TypeORM。

> 本项目派生自 [`atelierkit/api`](https://github.com/atelierkit/api)（2026-11-27），
> 复用了其认证、访问控制、系统配置与文件存储，删除了云资源相关模块。

## 快速开始

```bash
cp .env.example .env      # 填写 POSTGRES_* / REDIS_* / UPLOAD_DIR 等
yarn install
yarn migration:run        # 建表（表结构只由迁移决定，synchronize 已关闭）
yarn start:dev            # 默认监听 80（可用 PORT 覆盖）
```

首次启动后访问 `/setup` 流程创建管理员账号（`SETUP_TOKEN` 见 `.env.example`）。

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `yarn start:dev` | 开发模式（watch） |
| `yarn build` / `yarn start:prod` | 构建 / 运行生产产物 |
| `yarn migration:run` / `migration:revert` / `migration:show` | 执行 / 回滚 / 查看迁移（详见 `docs/database.md`） |
| `yarn migration:generate <path>` | 按实体与当前库的差异生成迁移 |
| `yarn lint` | oxlint（type-aware） |
| `yarn test` | 单元测试（vitest，不依赖外部服务） |
| `yarn test:cov` | 覆盖率（CI 用，有阈值） |
| `yarn test:e2e` | e2e（需要真实 PostgreSQL + Redis，手工执行） |

## 目录

```
apps/api/
├── admin/          # 系统配置、操作日志、请求日志
├── auth/           # 登录 / 刷新 / 登出
├── database/       # 数据源参数、实体清单、迁移（表结构的唯一来源）
├── shared/         # 认证、用户、角色、令牌、审计、邮件、存储、Redis
├── capture/        # 图片采集（API Key 鉴权）          待建
├── wrong-question/ # 错题 CRUD、确认、复习、掌握         待建
├── knowledge/      # 知识点（扁平）                     待建
└── stats/          # 统计                                待建
```

- `UPLOAD_DIR` 必须指向挂载卷，否则容器重建即丢图片。
- 表统一前缀 `teach_`，审计表 `teach_xxx_logs`。

## 文档

- `AGENTS.md` —— 本仓库的开发约定（ESM 铁律、来源与分叉、提交门禁）
- `docs/database.md` —— 建库与迁移（命令、新库/已有库、改表流程、验证记录）
- `docs/auth-and-initialization.md` —— 登录、初始化与会话
- 方案与设计文档在个人工具平台工作区：`teach-project-plan-2026-11-27.md`、
  `teach-account-relation-design-2026-11-27.md`、`wrong-question-capture-design-2026-11-26.md`

## License

MIT
