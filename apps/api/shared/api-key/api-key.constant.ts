/**
 * API Key 的 scope
 *
 * 注：首期只签发 `wq:write` —— 学生提交错题只需写；读接口走浏览器登录（JWT），
 * 不通过 Key 开放，避免"拿着 Key 就能批量导出自己全部错题"这类不必要的暴露。
 */

/** 写错题（采集图片、提交题目、确认） */
export const SCOPE_WQ_WRITE = 'wq:write';
/** 读错题（预留，首期不签发） */
export const SCOPE_WQ_READ = 'wq:read';

/** Key 的可见前缀，注：便于管理员在列表里辨认，不泄露 Key 本体 */
export const API_KEY_PREFIX = 'wqk_';
