# 建库与迁移（实现说明）

> 范围：`apps/api/database/` 与 `package.json` 的 `migration:*` 脚本。
> 本文描述的是**当前生效的实现**；代码与本文不一致时以代码为准，并同步修正本文。

## 1. 一条硬规则：表结构只由迁移决定

`buildDataSourceOptions()` 里 `synchronize` **恒为 `false`**，不再按 `NODE_ENV` 放行 dev/demo。

原先的写法在开发库上很方便，但代价是**两套真相**：本地按实体建表、CI 与生产按迁移建表。
实体改了而忘了写迁移时，本地一切正常，换一台机器或换一个库就缺列 —— 而这类问题
通常在生产第一次部署时才暴露。所以：**改实体必须配一条迁移**，没有例外。

> 历史背景：项目在 M0–M2 阶段完全依赖 `synchronize`，生产环境该开关为 `false`，
> 等于「新库一张表都不建」。这就是 2026-11-28 部署评估里的 P0 第一条。

## 2. 文件职责

| 文件 | 作用 |
| --- | --- |
| `database/db.options.ts` | 读并校验 `POSTGRES_*`、连接池参数。应用与 CLI **共用这一份**，避免"服务连 A 库、迁移落 B 库" |
| `database/entities.ts` | 建库要覆盖的实体清单（`ENTITIES`，13 个）+ 明确不登记的豁免（`UNREGISTERED_ENTITIES`） |
| `database/data-source.options.ts` | 组装 TypeORM 参数（`synchronize` / `migrationsRun` / 台账表名）**纯函数、无副作用** |
| `database/data-source.ts` | CLI 的 `-d` 入口，只做 `new DataSource(buildDataSourceOptions())` |
| `database/migrations/*.ts` | 迁移本体；`migrations/index.ts` 是登记表，按时间戳升序 |
| `apps/api/app.module.ts` | `TypeOrmModule.forRootAsync` 直接用 `buildDataSourceOptions()`，不再自己写一份 |

为什么不用 `autoLoadEntities`：它只登记**被 `forFeature` 引用过**的实体。某个模块忘了
`forFeature` 时，同步模式下毫无症状（表早就存在），迁移建的新库却会少一张表。
`entities.spec.ts` 会拿磁盘上所有 `*.entity.ts` 的 `@Entity('…')` 反向核对 `ENTITIES`，
"加了实体却忘了登记"会在提交门禁上红。

## 3. 命令

| 命令 | 说明 |
| --- | --- |
| `yarn migration:run` | 先 `yarn build` 再执行未跑过的迁移（本地用） |
| `yarn migration:revert` | 回滚最后一条迁移 |
| `yarn migration:show` | 列出迁移与执行状态（会创建空的台账表） |
| `yarn migration:generate apps/api/database/migrations/<名字>` | 按实体与**当前库**的差异生成迁移 |
| `yarn migration:run:dist` | 不重新构建，直接跑 `dist` 里的产物（容器内 / CI 用） |

脚本细节：

- CLI 读的是**编译产物** `dist/apps/api/database/data-source.js`（`--env-file-if-exists=.env` 注入本地环境变量），
  所以本地命令都串了 `yarn build`：**跑一张旧的 `dist` 等于跑旧的迁移**，这个坑不值得留。
- 容器内没有 `typescript` / `nest cli`（运行镜像只装生产依赖），因此用 `migration:run:dist`，
  环境变量由 `docker run --env-file` 提供。

## 4. 新库从零建库

```bash
cp .env.example .env        # 填 POSTGRES_* 等
yarn install
yarn migration:run          # 建出 13 张表 + 32 个索引（含 6 个唯一索引）
yarn start:prod             # 或 yarn start:dev
```

启动后走 `/setup` 创建管理员账号（`SETUP_TOKEN` 见 `.env.example`）。
内置角色由 `seedRoles` 在启动时补齐，不需要迁移参与。

## 5. 已有库（迁移上线前就存在的库）

`teach_dev` 这类库是 `synchronize` 建的，表**已经存在**，直接 `migration:run` 会报
`relation "teach_operates" already exists`。两种处理方式，二选一：

**A. 记基线（保留数据）** —— 在库里执行一次（管理页/psql 都可以，属一次性运维动作）：

```sql
-- 1) 先让 CLI 建出空的台账表：yarn migration:show
-- 2) 把这唯一的初始迁移标记为"已执行"
INSERT INTO teach_migrations ("timestamp", "name")
VALUES (1795815854626, 'InitSchema1795815854626');
```

之后 `yarn migration:show` 应显示 `[X] InitSchema1795815854626`，新迁移可以正常叠加。

**B. 重建（数据可丢时更干净）** —— 清空 `public` 再按第 4 节走一遍。
`teach_dev` 里只有测试数据，B 往往比 A 更省事；生产/预演库走 A。

**⚠️ B 方案有三步，漏掉任何一步都会卡住**（2026-11-28 实测）：

```sql
-- 1) 清空结构。DROP/CREATE DATABASE 需要 CREATEDB 权限，业务账号通常没有，
--    所以走「重建 schema」；owner 与 USAGE 要还原成 PG 15+ 的默认值
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
ALTER SCHEMA public OWNER TO pg_database_owner;
GRANT USAGE ON SCHEMA public TO PUBLIC;
```
```bash
yarn migration:run      # 2) 建 13 张表 + 32 个索引，台账记一行
yarn migration:show     #    [X] InitSchema1795815854626
```

```text
-- 3) 清 Redis（REDIS_DB）里的派生状态，否则"初始化"永远是完成状态：
DEL init                -- ← 关键：ready() 先看这个无 TTL 的缓存标记，
                        --   库已清空但它还留着 ⇒ /passport/init 仍返回 true、
                        --   /passport/setup 直接 409「系统已完成初始化」
DEL token:*             -- 旧令牌指向已不存在的用户，属死数据
```
`reqId`、`limit:ip:*` 不必动（前者是自增请求号，后者自带 TTL）。

清完之后 `/passport/init` 应返回 `{"initialized":false}`，再走一次 `/passport/setup`
（`X-Setup-Token` 取 `.env` 的 `SETUP_TOKEN`）重建管理员，内置角色由启动时的 `seedRoles` 自动补齐。

## 6. 改表结构的流程

1. 改实体（`*.entity.ts`）；新增实体要同时在 `database/entities.ts` 登记。
2. `yarn migration:generate apps/api/database/migrations/<动词-对象>` —— **对着已有数据的库生成**，
   生成结果为空说明实体与库已经一致（此时不要提交这个空文件）。
3. 逐条读生成的 SQL：`DROP` / `SET NOT NULL` / 收紧类型这类破坏性语句，要么改写成
   "加列 → 回填 → 收紧" 三步，要么在迁移注释里写清为什么可以一步到位。
4. `yarn migration:run`，再跑一遍 `generate` 确认差异为空。
5. 把新迁移类加进 `migrations/index.ts`（`generate` 不会自动登记）。

已上线的迁移**不要改**：改了只对"还没跑过它的库"生效，跑过的库不会重放。

## 7. 本次初始迁移的验证记录（2026-11-28）

开发库 `teach_dev` 上没有可用的空库（用户 `teach` 无 `CREATEDB`），改用**同库内的空 schema**
`mig_verify` + `search_path` 验证，全程不触碰 `public`：

| 步骤 | 结果 |
| --- | --- |
| 实体 ↔ `public`（`synchronize` 建的）schema diff | `up=0 down=0`（说明 `ENTITIES` 就是现有结构） |
| 空 schema 上 `migration:run` | 229 条语句全部成功，`teach_migrations` 记一行 |
| 迁移后 ↔ 实体 schema diff | `up=0 down=0` |
| 迁移后 ↔ `public` 逐列比对（`information_schema.columns`，含列注释、默认值、可空性） | 184 列 vs 184 列，**0 差异** |
| 索引比对（`pg_indexes`，忽略 schema 限定） | 45 vs 45，**0 差异**；5 个命名唯一索引全在（`uniq_teach_api_keys_hash` / `uniq_teach_capture_images` / `uniq_teach_student_relations` / `uniq_teach_wrong_questions_seq` / `idx_users_username`），第 6 个是 `teach_users.email` |
| `migration:revert` | 13 张表全部删掉，只剩台账表（`down` 只删表：索引随表消失，见下） |
| 收尾 | `mig_verify` schema 已 `drop cascade`；`public` 仍是 13 张表 |
| 应用启动（`synchronize=false` 连 `teach_dev`） | `Nest application successfully started`，内置角色补齐正常 |

### 7.1 真实空库重建（2026-11-28，按 §5 的 B 方案执行）

上表的验证是在临时 schema 里做的。当天随后按 B 方案把 `teach_dev` **真的清空重建**了一遍，
结果与临时 schema 一致，并暴露了一个临时 schema 验不出来、而重建一定遇到的问题（见 §5 第 3 步）：

| 步骤 | 结果 |
| --- | --- |
| 重建前备份 | 13 张表逐表导出 JSON（39 KB，含 2 用户 / 3 学生 / 5 Key / 2 图 / 3 题 / 64 条请求日志） |
| `DROP SCHEMA public CASCADE` + 建回 + 还原 owner/USAGE | `public` 表数 0，owner `pg_database_owner` |
| `yarn migration:run` | 成功；`public` 14 张表（13 + `teach_migrations`）、46 个索引（45 + 台账主键）、6 个非主键唯一索引 |
| 结构 ↔ 实体 schema diff | `up=0 down=0` |
| `yarn migration:show` | `[X] InitSchema1795815854626` |
| 启动应用 | `successfully started`；`seedRoles` 写入 admin / parent / student 三个内置角色 |
| 清 Redis（`init` + `token:*`）后 `/passport/init` | `{"initialized":false}` |
| `/passport/setup` 重建管理员 | `201`，admin 落库、`teach_settings` 写入 `init` 标记 |
| 登录 / 登出 | `POST /passport/login` 200，`DELETE /user/logout` 200，令牌已回收 |

### 7.2 第一次真实增量迁移（2026-11-28，知识点表）

`teach_knowledge_points` 是迁移机制上线后的第一条增量，完整走了一遍 §6 的流程：

| 步骤 | 结果 |
| --- | --- |
| 改实体 + 登记进 `ENTITIES` | `entities.spec.ts` 同步通过（少登记会红） |
| `yarn migration:generate …/AddKnowledgePoints` | 生成 `CREATE TABLE` + 2 个索引 + 列注释 |
| 人工审阅并规范化 | 单引号、去双空格、补注释；`down` 只留 `DROP TABLE`（生成的 `down` 带 `"public".` 前缀，与 schema 无关的要求冲突） |
| 登记进 `migrations/index.ts` | `migration:show` 显示 `[ ] AddKnowledgePoints…` |
| `yarn migration:run` | 在**有数据的开发库**上增量执行成功，台账新增一行 |
| 再跑一次 `migration:generate` | `No changes in database schema were found` —— 实体与库已无差异 |

两个实现细节值得记下来：

- **`down` 只删表**：typeorm 1.1.2 生成的 down 把部分 `DROP INDEX` 排在 `DROP TABLE` 之后，
  索引已被表带走，再删会报"不存在"。本迁移无外键，删表即可。
- **索引名带 schema 前缀的坑**：用 `search_path` 生成时，typeorm 生成的 `DROP INDEX` 会写成
  `DROP INDEX "mig_gen"."…"`。迁移必须与 schema 无关，生成脚本里做了剥离（已体现在产物中：
  产物里搜不到临时 schema 名）。

## 8. 部署注意

- **必须先跑迁移再起服务**。容器内的一次性命令：

  ```bash
  docker run --rm --network <net> --env-file .env <image> \
    node node_modules/typeorm/cli.js migration:run -d dist/apps/api/database/data-source.js
  ```

  失败就别启动新容器：表结构没到位的服务起来只会 500。
- `MIGRATIONS_RUN=true` 可让应用启动时自动迁移，默认关闭。多实例同时启动会抢同一张台账表，
  只在单实例场景开。
- `synchronize` 不再受 `NODE_ENV` 影响，**任何环境都不会自动改表**。
