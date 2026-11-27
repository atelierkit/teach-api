# AGENTS.md — 教辅项目 · 后端（teach-api）

> 教辅项目的后端服务。**派生自 `atelierkit/api`**（2026-11-27 新建仓库拷入），
> 已裁掉 `cloud` / `tencent` / `aliyun` / `data` 四个云资源域与 `apps/worker`。
> 方案文档在个人工具平台工作区：`teach-project-plan-2026-11-27.md`、`teach-account-relation-design-2026-11-27.md`。

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `apps/api` | 唯一的应用（NestJS，ESM） |
| `apps/api/shared` | 跨模块共享：auth / token / user / role / operate / req / setting / setup / email / redis / queue / storage / monitor |
| `apps/api/{auth,admin}` | 登录与访问控制、系统配置与日志 |
| `apps/api/{capture,wrong-question,knowledge,stats}` | 教辅项目新增业务（待建） |
| `libs/` | 空占位，暂无共享库 |
| `apps/api/test` | e2e 辅助 |

- 生产产物在 `dist/apps/api/`，入口 `dist/apps/api/main.js`。
- 路径别名只有 **`@shared`**（→ `apps/api/shared/index.ts`）。模块之间一律走相对路径，不新增 `@teach` 之类别名。

## ESM 铁律（两条，违反即运行时报错）

1. **内部相对导入必须带 `.js` 后缀**：`import { X } from './x.service.js'`。
2. **不用桶文件互相导入**：ESM 下会因 TDZ 抛 `Cannot access 'X' before initialization`。
   `shared/index.ts` **只对外聚合**，`shared/` 内部不许反向引用它。

## 冻结区（与 `atelierkit/api` 共用代码）

`shared/{auth,token,user,role}` 与 `apps/api/{auth,admin}` 复制自 `atelierkit/api`。

- 模板为**冻结区**：只接受同步的安全修复，不做本地演进；
- 任一处改动，`atelierkit/api` 与 `teach-api` 需**当周互相同步**；
- 需要改认证语义时，先在方案文档里记决策，再两边同时改。

## 本项目的额外约定

| 约定 | 说明 |
| --- | --- |
| 表前缀 | 全部 `teach_`，审计表 `teach_xxx_logs` |
| 两种凭据 | 浏览器 JWT（`TokenGuard`）与 agent `X-Api-Key`（`ApiKeyGuard` + `@RequireScope()`）**并存且互不替代** |
| 错误形状 | 校验失败返回**逐字段**原因 `{ code, message, fields: [{ field, reason }] }`，agent 依赖它自愈 |
| 录入幂等 | `dedupe_key = sha256(图片字节)`，重复上传返 `200 + deduped:true`（**不可返 409**，会让 agent 陷入重试） |
| 权限 | 禁止散落 `role === 'xxx'`；一律走 `canReadStudent` / `canManageStudent` 并叠加 `scopeFilter` |
| 文件存储 | 走 `shared/storage` 的 `FileStorage` 接口，不要直接 `fs.writeFile` |

## 日志口径

- 级别由 `apps/api/log.options.ts` 的 `resolveLogLevels()` 决定：默认 `error / warn / log`，`LOG_LEVEL` 可临时放开。**不要在入口硬编码级别数组**。
- 请求路径上**不许**打 `debug` 或 `log`（每请求刷屏会把真故障淹掉）；`log` 只用于状态变更（启动摘要、初始化完成等）。
- 恢复类事件用 `warn`（现场常把 `LOG_LEVEL` 收窄成 `error`，`log` 会被滤掉）。

## 提交门禁

- `.husky/pre-commit`：`oxlint --type-aware apps/ libs/` → `vitest run`，任一失败即拒绝提交。
- **不要用 `git commit --no-verify` 绕过**；确认是环境问题（缺 PG/Redis）时说明原因，由用户决定。
- 钩子只跑单测；`yarn test:e2e` 需要真实 PG + Redis，手工执行。
- 覆盖率门槛在 `vitest.config.ts` 的 `coverage.thresholds`，只有 `yarn test:cov` 校验，**CI 跑它** —— 本地绕过会在 CI 红。

## 测试的既有坑

- 带 `@Type()` 的 DTO 用例必须自己 `import 'reflect-metadata'`（vitest 不走 Nest 引导）。
- 参数装饰器要从 `ROUTE_ARGS_METADATA` 取 `factory` 才能单测。
- **vitest 不做类型检查**（`tsconfig.app.json` 排除了 `*.spec.ts`），spec 的类型错误要另跑 `tsc --noEmit` 才看得见。
- 纯逻辑（状态迁移、幂等键、复习调度）必须抽成独立文件再测，不要塞进 controller。

## 环境

- `.env` 从 `.env.example` 复制，**不入库**。
- 数据库用独立库 `teach`（与 `atelierkit/api` 共用 PostgreSQL 实例，不同库）。
