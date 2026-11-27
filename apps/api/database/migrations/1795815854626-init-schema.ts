// 外部依赖
import { type MigrationInterface, type QueryRunner } from 'typeorm';

/**
 * 初始迁移：一次建出全部表与索引
 *
 * 注：本文件由 `typeorm schema:log` 对**空 schema** 的差异生成，**不要手改 SQL** ——
 * 结构要改就新加一条迁移，改这里会让"迁移记录"与"实际结构"对不上，
 * 已部署的库也拿不到这次改动。
 *
 * 覆盖：229 条语句 = 13 张表 + 32 个索引（其中 6 个唯一索引）+ 列注释。
 * 唯一索引：`uniq_teach_api_keys_hash` / `idx_users_username` /
 * `uniq_teach_capture_images` / `uniq_teach_student_relations` /
 * `uniq_teach_wrong_questions_seq` / `teach_users.email`（自动命名）。
 * 基线：与 2026-11-28 开发库 `teach_dev`（原由 `synchronize` 建出）逐列一致；
 * 已在空 schema 上 `migration:run` 后用 schema diff = 0 验证（见 docs/database.md）。
 */
export class InitSchema1795815854626 implements MigrationInterface {
  name = 'InitSchema1795815854626';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "teach_operates" ("id" BIGSERIAL NOT NULL, "name" text NOT NULL, "operate" text NOT NULL, "user_id" integer NOT NULL DEFAULT '0', "remark" text NOT NULL DEFAULT '', "at" bigint NOT NULL, CONSTRAINT "PK_8e2ed5e597c40479290bc5f8ca4" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_operates"."id" IS '操作序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_operates"."name" IS '操作对象'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_operates"."operate" IS '操作类型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_operates"."user_id" IS '操作用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_operates"."remark" IS '操作备注'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_operates"."at" IS '操作时间'`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_operates_name" ON "teach_operates" ("name")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_operates_operate" ON "teach_operates" ("operate")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_operates_user_id" ON "teach_operates" ("user_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_operates_at" ON "teach_operates" ("at")`,
    );
    await queryRunner.query(
      `CREATE TABLE "teach_req_logs" ("req_id" bigint NOT NULL, "user_id" integer NOT NULL DEFAULT '0', "url" text NOT NULL, "controller" text NOT NULL, "action" text NOT NULL, "status" integer NOT NULL DEFAULT '200', "client_ip" inet NOT NULL, "server_ip" inet NOT NULL, "start_at" bigint NOT NULL DEFAULT '0', "end_at" bigint NOT NULL DEFAULT '0', CONSTRAINT "PK_25e4818cdb9a9bab9af81b4aadf" PRIMARY KEY ("req_id"))`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_req_logs"."req_id" IS '请求ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_req_logs"."user_id" IS '请求用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_req_logs"."url" IS '请求路径'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_req_logs"."controller" IS '控制器'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_req_logs"."action" IS '方法名'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_req_logs"."status" IS '响应状态码'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_req_logs"."client_ip" IS '客户端IP'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_req_logs"."server_ip" IS '服务器IP'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_req_logs"."start_at" IS '请求到达时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_req_logs"."end_at" IS '响应完成时间'`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_req_logs_user_id" ON "teach_req_logs" ("user_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_req_logs_status" ON "teach_req_logs" ("status")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_req_logs_start_at" ON "teach_req_logs" ("start_at")`,
    );
    await queryRunner.query(
      `CREATE TABLE "teach_settings" ("status" boolean NOT NULL DEFAULT true, "value" json NOT NULL, "code" text NOT NULL, "update_user_id" integer NOT NULL, "update_operate" text NOT NULL, "update_operate_id" bigint NOT NULL DEFAULT '0', "update_req_id" bigint NOT NULL DEFAULT '0', "update_at" bigint NOT NULL DEFAULT '0', "create_user_id" integer NOT NULL, "create_at" bigint NOT NULL DEFAULT '0', CONSTRAINT "PK_5fed6437b4e5b080188ecbe8577" PRIMARY KEY ("code"))`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings"."status" IS '状态'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings"."value" IS '值'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings"."code" IS '配置编码'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings"."update_user_id" IS '更新用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings"."update_operate" IS '操作类型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings"."update_operate_id" IS '操作序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings"."update_req_id" IS '请求序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings"."update_at" IS '更新时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings"."create_user_id" IS '创建用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings"."create_at" IS '创建时间'`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7015a705e602ff370da54f30d4" ON "teach_settings" ("update_operate_id")`,
    );
    await queryRunner.query(
      `CREATE TABLE "teach_settings_logs" ("status" boolean NOT NULL DEFAULT true, "value" json NOT NULL, "code" text NOT NULL, "update_user_id" integer NOT NULL, "update_operate" text NOT NULL, "update_operate_id" bigint NOT NULL DEFAULT '0', "update_req_id" bigint NOT NULL DEFAULT '0', "update_at" bigint NOT NULL DEFAULT '0', "log_id" BIGSERIAL NOT NULL, CONSTRAINT "PK_e55aa469615f21fadb71a7f520f" PRIMARY KEY ("log_id"))`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings_logs"."status" IS '状态'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings_logs"."value" IS '值'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings_logs"."code" IS '配置编码'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings_logs"."update_user_id" IS '更新用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings_logs"."update_operate" IS '操作类型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings_logs"."update_operate_id" IS '操作序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings_logs"."update_req_id" IS '请求序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings_logs"."update_at" IS '更新时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_settings_logs"."log_id" IS '日志序号'`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_aabf19f438700107f353dc17f5" ON "teach_settings_logs" ("update_operate_id")`,
    );
    await queryRunner.query(
      `CREATE TABLE "teach_roles" ("name" text NOT NULL DEFAULT '', "description" text NOT NULL DEFAULT '', "sort" integer NOT NULL DEFAULT '0', "status" boolean NOT NULL DEFAULT true, "id" text NOT NULL, "update_user_id" integer NOT NULL, "update_operate" text NOT NULL, "update_operate_id" bigint NOT NULL DEFAULT '0', "update_req_id" bigint NOT NULL DEFAULT '0', "update_at" bigint NOT NULL DEFAULT '0', "create_user_id" integer NOT NULL, "create_at" bigint NOT NULL DEFAULT '0', CONSTRAINT "PK_70b1a3f3fff1457738ae8b0d19b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`COMMENT ON COLUMN "teach_roles"."name" IS '名称'`);
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles"."description" IS '描述'`,
    );
    await queryRunner.query(`COMMENT ON COLUMN "teach_roles"."sort" IS '排序'`);
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles"."status" IS '状态'`,
    );
    await queryRunner.query(`COMMENT ON COLUMN "teach_roles"."id" IS 'id'`);
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles"."update_user_id" IS '更新用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles"."update_operate" IS '操作类型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles"."update_operate_id" IS '操作序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles"."update_req_id" IS '请求序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles"."update_at" IS '更新时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles"."create_user_id" IS '创建用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles"."create_at" IS '创建时间'`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_df7e9b9dd73f6dd822b3f9c50f" ON "teach_roles" ("update_operate_id")`,
    );
    await queryRunner.query(
      `CREATE TABLE "teach_roles_logs" ("name" text NOT NULL DEFAULT '', "description" text NOT NULL DEFAULT '', "sort" integer NOT NULL DEFAULT '0', "status" boolean NOT NULL DEFAULT true, "id" text NOT NULL, "update_user_id" integer NOT NULL, "update_operate" text NOT NULL, "update_operate_id" bigint NOT NULL DEFAULT '0', "update_req_id" bigint NOT NULL DEFAULT '0', "update_at" bigint NOT NULL DEFAULT '0', "log_id" BIGSERIAL NOT NULL, CONSTRAINT "PK_945be839306a26c1165a3a2b2c4" PRIMARY KEY ("log_id"))`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles_logs"."name" IS '名称'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles_logs"."description" IS '描述'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles_logs"."sort" IS '排序'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles_logs"."status" IS '状态'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles_logs"."id" IS 'id'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles_logs"."update_user_id" IS '更新用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles_logs"."update_operate" IS '操作类型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles_logs"."update_operate_id" IS '操作序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles_logs"."update_req_id" IS '请求序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles_logs"."update_at" IS '更新时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_roles_logs"."log_id" IS '日志序号'`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_77e58d81073223b4194b94cc0b" ON "teach_roles_logs" ("update_operate_id")`,
    );
    await queryRunner.query(
      `CREATE TABLE "teach_api_keys" ("id" SERIAL NOT NULL, "student_id" integer NOT NULL, "key_hash" text NOT NULL, "key_prefix" text NOT NULL DEFAULT '', "name" text NOT NULL DEFAULT '', "scopes" text array NOT NULL DEFAULT '{wq:write}', "expires_at" bigint NOT NULL DEFAULT '0', "revoked_at" bigint NOT NULL DEFAULT '0', "last_used_at" bigint NOT NULL DEFAULT '0', "create_user_id" integer NOT NULL, "create_at" bigint NOT NULL DEFAULT '0', "update_user_id" integer NOT NULL, "update_operate" text NOT NULL, "update_operate_id" bigint NOT NULL DEFAULT '0', "update_req_id" bigint NOT NULL DEFAULT '0', "update_at" bigint NOT NULL DEFAULT '0', CONSTRAINT "PK_d12b51c63e93d53f2d955f6c6d1" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."id" IS 'Key ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."student_id" IS '所属学生ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."key_hash" IS 'sha256(Key)'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."key_prefix" IS '可见前缀'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."name" IS '名称'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."scopes" IS '授权范围'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."expires_at" IS '过期时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."revoked_at" IS '撤销时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."last_used_at" IS '最近使用时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."create_user_id" IS '创建用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."create_at" IS '创建时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."update_user_id" IS '更新用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."update_operate" IS '操作类型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."update_operate_id" IS '操作序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."update_req_id" IS '请求序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_api_keys"."update_at" IS '更新时间'`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_teach_api_keys_student" ON "teach_api_keys" ("student_id")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uniq_teach_api_keys_hash" ON "teach_api_keys" ("key_hash")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_8e61052583774918e4e5a4f70b" ON "teach_api_keys" ("update_operate_id")`,
    );
    await queryRunner.query(
      `CREATE TABLE "teach_users" ("username" text NOT NULL DEFAULT '', "name" text NOT NULL DEFAULT '', "avatar" text NOT NULL DEFAULT '', "status" boolean NOT NULL DEFAULT true, "roles" text array NOT NULL DEFAULT '{}', "id" SERIAL NOT NULL, "email" text, "password" text NOT NULL DEFAULT '', "password_at" bigint NOT NULL DEFAULT '0', "token_valid" integer NOT NULL DEFAULT '1440', "login_times" integer NOT NULL DEFAULT '0', "first_login_at" bigint NOT NULL DEFAULT '0', "last_login_ip" inet NOT NULL DEFAULT '127.0.0.1', "last_login_at" bigint NOT NULL DEFAULT '0', "last_session_at" bigint NOT NULL DEFAULT '0', "update_user_id" integer NOT NULL, "update_operate" text NOT NULL, "update_operate_id" bigint NOT NULL DEFAULT '0', "update_req_id" bigint NOT NULL DEFAULT '0', "update_at" bigint NOT NULL DEFAULT '0', "create_user_id" integer NOT NULL, "create_at" bigint NOT NULL DEFAULT '0', CONSTRAINT "PK_89f4d7ebfc5d4eb7872f7e1b7aa" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."username" IS '登录用户名'`,
    );
    await queryRunner.query(`COMMENT ON COLUMN "teach_users"."name" IS '昵称'`);
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."avatar" IS '头像URL'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."status" IS '启用状态'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."roles" IS '用户授权角色'`,
    );
    await queryRunner.query(`COMMENT ON COLUMN "teach_users"."id" IS '用户ID'`);
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."email" IS '电子邮箱'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."password" IS '密码哈希'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."password_at" IS '密码最后修改时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."token_valid" IS '令牌有效期（分钟），0表示长期有效'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."login_times" IS '登录次数'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."first_login_at" IS '首次登录时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."last_login_ip" IS '最后登录IP'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."last_login_at" IS '最后登录时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."last_session_at" IS '最后会话时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."update_user_id" IS '更新用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."update_operate" IS '操作类型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."update_operate_id" IS '操作序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."update_req_id" IS '请求序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."update_at" IS '更新时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."create_user_id" IS '创建用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users"."create_at" IS '创建时间'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_6ba9645cafb4ab29cf88dab388" ON "teach_users" ("email")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "idx_users_username" ON "teach_users" ("username")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_993b241f04628f5ace71bac7cc" ON "teach_users" ("update_operate_id")`,
    );
    await queryRunner.query(
      `CREATE TABLE "teach_users_logs" ("username" text NOT NULL DEFAULT '', "name" text NOT NULL DEFAULT '', "avatar" text NOT NULL DEFAULT '', "status" boolean NOT NULL DEFAULT true, "roles" text array NOT NULL DEFAULT '{}', "id" integer NOT NULL, "email" text, "update_user_id" integer NOT NULL, "update_operate" text NOT NULL, "update_operate_id" bigint NOT NULL DEFAULT '0', "update_req_id" bigint NOT NULL DEFAULT '0', "update_at" bigint NOT NULL DEFAULT '0', "log_id" BIGSERIAL NOT NULL, CONSTRAINT "PK_00fb16db13193a37d81bddbaaf7" PRIMARY KEY ("log_id"))`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users_logs"."username" IS '登录用户名'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users_logs"."name" IS '昵称'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users_logs"."avatar" IS '头像URL'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users_logs"."status" IS '启用状态'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users_logs"."roles" IS '用户授权角色'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users_logs"."id" IS '用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users_logs"."email" IS '电子邮箱'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users_logs"."update_user_id" IS '更新用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users_logs"."update_operate" IS '操作类型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users_logs"."update_operate_id" IS '操作序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users_logs"."update_req_id" IS '请求序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users_logs"."update_at" IS '更新时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_users_logs"."log_id" IS '日志序号'`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_eca7bde09816fecb8888aa972a" ON "teach_users_logs" ("id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_1f8693afd429ebf7ac1bfa5e71" ON "teach_users_logs" ("update_operate_id")`,
    );
    await queryRunner.query(
      `CREATE TABLE "teach_capture_images" ("id" SERIAL NOT NULL, "student_id" integer NOT NULL, "dedupe_key" text NOT NULL, "path" text NOT NULL, "thumb_path" text NOT NULL DEFAULT '', "width" integer NOT NULL DEFAULT '0', "height" integer NOT NULL DEFAULT '0', "bytes" integer NOT NULL DEFAULT '0', "mime" text NOT NULL DEFAULT 'image/jpeg', "note" text NOT NULL DEFAULT '', "status" text NOT NULL DEFAULT 'pending', "source" text NOT NULL DEFAULT 'workbuddy', "create_user_id" integer NOT NULL, "create_at" bigint NOT NULL DEFAULT '0', "update_user_id" integer NOT NULL, "update_operate" text NOT NULL, "update_operate_id" bigint NOT NULL DEFAULT '0', "update_req_id" bigint NOT NULL DEFAULT '0', "update_at" bigint NOT NULL DEFAULT '0', CONSTRAINT "PK_6b58101905aa4d6ad25629f6aec" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."id" IS '图片ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."student_id" IS '所属学生ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."dedupe_key" IS 'sha256(原始字节)'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."path" IS '原图相对路径'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."thumb_path" IS '缩略图相对路径'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."width" IS '宽'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."height" IS '高'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."bytes" IS '字节数'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."mime" IS 'MIME 类型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."note" IS '学生补充说明原话'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."status" IS '处理进度'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."source" IS '来源'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."create_user_id" IS '创建用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."create_at" IS '创建时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."update_user_id" IS '更新用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."update_operate" IS '操作类型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."update_operate_id" IS '操作序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."update_req_id" IS '请求序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_capture_images"."update_at" IS '更新时间'`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_teach_capture_images_student" ON "teach_capture_images" ("student_id")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uniq_teach_capture_images" ON "teach_capture_images" ("student_id", "dedupe_key")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7bc38ea763407e35da08e52083" ON "teach_capture_images" ("update_operate_id")`,
    );
    await queryRunner.query(
      `CREATE TABLE "teach_students" ("name" text NOT NULL DEFAULT '', "grade" text NOT NULL DEFAULT '', "account_user_id" integer, "created_by_user_id" integer NOT NULL DEFAULT '0', "id" SERIAL NOT NULL, "update_user_id" integer NOT NULL, "update_operate" text NOT NULL, "update_operate_id" bigint NOT NULL DEFAULT '0', "update_req_id" bigint NOT NULL DEFAULT '0', "update_at" bigint NOT NULL DEFAULT '0', "create_user_id" integer NOT NULL, "create_at" bigint NOT NULL DEFAULT '0', CONSTRAINT "PK_c7151a816d71cf3e2abfaf85331" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_students"."name" IS '学生姓名'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_students"."grade" IS '年级'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_students"."account_user_id" IS '学生本人的登录账号ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_students"."created_by_user_id" IS '创建者用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_students"."id" IS '学生ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_students"."update_user_id" IS '更新用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_students"."update_operate" IS '操作类型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_students"."update_operate_id" IS '操作序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_students"."update_req_id" IS '请求序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_students"."update_at" IS '更新时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_students"."create_user_id" IS '创建用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_students"."create_at" IS '创建时间'`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_teach_students_account_user" ON "teach_students" ("account_user_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_952bfe0a26ddb287670c749a96" ON "teach_students" ("update_operate_id")`,
    );
    await queryRunner.query(
      `CREATE TABLE "teach_student_relations" ("id" SERIAL NOT NULL, "student_id" integer NOT NULL, "user_id" integer NOT NULL, "relation" text NOT NULL DEFAULT 'parent', "status" text NOT NULL DEFAULT 'active', "source" text NOT NULL DEFAULT 'admin', "confirmed_at" bigint NOT NULL DEFAULT '0', "revoked_at" bigint NOT NULL DEFAULT '0', "create_user_id" integer NOT NULL, "create_at" bigint NOT NULL DEFAULT '0', "update_user_id" integer NOT NULL, "update_operate" text NOT NULL, "update_operate_id" bigint NOT NULL DEFAULT '0', "update_req_id" bigint NOT NULL DEFAULT '0', "update_at" bigint NOT NULL DEFAULT '0', CONSTRAINT "PK_4655b9f6ef43de7ce64a085d5a7" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."id" IS '关联ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."student_id" IS '学生ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."user_id" IS '账号ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."relation" IS '关系类型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."status" IS '关系状态'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."source" IS '发起方'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."confirmed_at" IS '生效时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."revoked_at" IS '解除时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."create_user_id" IS '创建用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."create_at" IS '创建时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."update_user_id" IS '更新用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."update_operate" IS '操作类型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."update_operate_id" IS '操作序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."update_req_id" IS '请求序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_student_relations"."update_at" IS '更新时间'`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_teach_student_relations_student" ON "teach_student_relations" ("student_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_teach_student_relations_user" ON "teach_student_relations" ("user_id")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uniq_teach_student_relations" ON "teach_student_relations" ("student_id", "user_id", "relation")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_6049b29de316cf86c5235fbd84" ON "teach_student_relations" ("update_operate_id")`,
    );
    await queryRunner.query(
      `CREATE TABLE "teach_wrong_questions" ("id" SERIAL NOT NULL, "student_id" integer NOT NULL, "image_id" integer, "seq" integer NOT NULL DEFAULT '0', "type" text NOT NULL DEFAULT 'fill', "stem" text NOT NULL DEFAULT '', "stem_latex" text NOT NULL DEFAULT '', "options" jsonb, "answer" text NOT NULL DEFAULT '', "student_answer" text NOT NULL DEFAULT '', "answer_struck" boolean NOT NULL DEFAULT false, "complete" boolean NOT NULL DEFAULT true, "verdict" text NOT NULL DEFAULT 'unknown', "node_ids" text array NOT NULL DEFAULT '{}', "cause_tags" text array NOT NULL DEFAULT '{}', "difficulty" integer NOT NULL DEFAULT '3', "confidence" real NOT NULL DEFAULT '0', "status" text NOT NULL DEFAULT 'draft', "mastery" integer NOT NULL DEFAULT '0', "mastery_source" text NOT NULL DEFAULT '', "review_count" integer NOT NULL DEFAULT '0', "last_review_at" bigint NOT NULL DEFAULT '0', "create_user_id" integer NOT NULL, "create_at" bigint NOT NULL DEFAULT '0', "update_user_id" integer NOT NULL, "update_operate" text NOT NULL, "update_operate_id" bigint NOT NULL DEFAULT '0', "update_req_id" bigint NOT NULL DEFAULT '0', "update_at" bigint NOT NULL DEFAULT '0', CONSTRAINT "PK_441a3a507f4ad11e1e167c564cb" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."id" IS '题目ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."student_id" IS '所属学生ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."image_id" IS '来源图片ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."seq" IS '图内题号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."type" IS '题型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."stem" IS '题干'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."stem_latex" IS '题干 LaTeX'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."options" IS '选择题选项'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."answer" IS '正确答案'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."student_answer" IS '学生作答'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."answer_struck" IS '作答被划掉'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."complete" IS '题干是否完整'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."verdict" IS '判定'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."node_ids" IS '知识点ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."cause_tags" IS '错因标签'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."difficulty" IS '难度'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."confidence" IS '识别置信度'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."status" IS '状态'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."mastery" IS '掌握度'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."mastery_source" IS '掌握度来源'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."review_count" IS '复习次数'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."last_review_at" IS '最近复习时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."create_user_id" IS '创建用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."create_at" IS '创建时间'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."update_user_id" IS '更新用户ID'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."update_operate" IS '操作类型'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."update_operate_id" IS '操作序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."update_req_id" IS '请求序号'`,
    );
    await queryRunner.query(
      `COMMENT ON COLUMN "teach_wrong_questions"."update_at" IS '更新时间'`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_teach_wrong_questions_student" ON "teach_wrong_questions" ("student_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_teach_wrong_questions_status" ON "teach_wrong_questions" ("status")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uniq_teach_wrong_questions_seq" ON "teach_wrong_questions" ("image_id", "seq")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9f8a8b92aac043e0596396f4cb" ON "teach_wrong_questions" ("update_operate_id")`,
    );
  }

  /**
   * 回滚：只删表
   *
   * 注：typeorm 1.1.2 生成的 down 把部分 `DROP INDEX` 排在 `DROP TABLE` 之后 ——
   * 索引已随表消失，再删会报"不存在"。本迁移没有任何外键，索引由表一并带走即可，
   * 故 down 只保留删表（顺序按建表逆序）。
   */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "teach_wrong_questions"`);
    await queryRunner.query(`DROP TABLE "teach_student_relations"`);
    await queryRunner.query(`DROP TABLE "teach_students"`);
    await queryRunner.query(`DROP TABLE "teach_capture_images"`);
    await queryRunner.query(`DROP TABLE "teach_users_logs"`);
    await queryRunner.query(`DROP TABLE "teach_users"`);
    await queryRunner.query(`DROP TABLE "teach_api_keys"`);
    await queryRunner.query(`DROP TABLE "teach_roles_logs"`);
    await queryRunner.query(`DROP TABLE "teach_roles"`);
    await queryRunner.query(`DROP TABLE "teach_settings_logs"`);
    await queryRunner.query(`DROP TABLE "teach_settings"`);
    await queryRunner.query(`DROP TABLE "teach_req_logs"`);
    await queryRunner.query(`DROP TABLE "teach_operates"`);
  }
}
