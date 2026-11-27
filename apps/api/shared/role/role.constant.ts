/**
 * 内置角色常量
 *
 * 注：角色以**字符串 ID** 存放（`teach_roles.id`，同时写进 `teach_users.roles` 文本数组），
 * 与 `atelierkit/api` 的模型一致 —— 新增角色只是多一行数据，不需要改表。
 */

/** 系统管理员：全部数据与系统配置 */
export const ROLE_ADMIN = 'admin';

/** 家长：管理名下学生与知识点 */
export const ROLE_PARENT = 'parent';

/** 学生：只看自己的错题与复习 */
export const ROLE_STUDENT = 'student';

/** 老师：预留，暂不启用（管辖范围需要「班级」，见方案 §4.1） */
export const ROLE_TEACHER = 'teacher';

/** 内置角色清单，注：初始化时写入，已存在则跳过 —— 不覆盖管理员改过的说明文字 */
export const BUILTIN_ROLES = [
  {
    id: ROLE_ADMIN,
    name: '管理员',
    description: '系统配置、用户与全部数据',
    sort: 1,
  },
  {
    id: ROLE_PARENT,
    name: '家长',
    description: '管理名下学生、知识点与错题',
    sort: 2,
  },
  {
    id: ROLE_STUDENT,
    name: '学生',
    description: '只看自己的错题、复习与统计',
    sort: 3,
  },
] as const;
