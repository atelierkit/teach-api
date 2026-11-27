// 外部依赖
import { describe, expect, it } from 'vitest';
// 内部依赖
import { buildDataSourceOptions } from './data-source.options.js';
import { PG_EXTRA } from './db.options.js';
import { ENTITIES } from './entities.js';
import { MIGRATIONS } from './migrations/index.js';

/** 一份完整的连接参数 */
const ENV = {
  POSTGRES_HOST: '192.168.1.3',
  POSTGRES_PORT: '5432',
  POSTGRES_DB: 'teach_dev',
  POSTGRES_USER: 'teach',
  POSTGRES_PSW: 'secret',
};

describe('数据源参数', () => {
  it('结构只由迁移决定 —— synchronize 恒为 false（dev / demo 也不例外）', () => {
    // 注：原实现按 NODE_ENV 在 dev/demo 下开 synchronize。开着它，开发库会按实体
    // 静默补齐差异，迁移文件随之失真：本地按实体建库、生产按迁移建库，两边悄悄不一样。
    for (const profile of ['dev', 'demo', 'prod', undefined]) {
      const options = buildDataSourceOptions({ ...ENV, NODE_ENV: profile });
      expect(options).toMatchObject({ type: 'postgres', synchronize: false });
    }
  });

  it('默认不在应用启动时自动迁移，MIGRATIONS_RUN=true 才开', () => {
    expect(buildDataSourceOptions({ ...ENV }).migrationsRun).toBe(false);
    expect(
      buildDataSourceOptions({ ...ENV, MIGRATIONS_RUN: 'false' }).migrationsRun,
    ).toBe(false);
    expect(
      buildDataSourceOptions({ ...ENV, MIGRATIONS_RUN: 'true' }).migrationsRun,
    ).toBe(true);
  });

  it('实体清单与迁移清单与单一来源是同一个引用（不是拷贝）', () => {
    const options = buildDataSourceOptions({ ...ENV });
    expect(options.entities).toBe(ENTITIES);
    expect(options.migrations).toBe(MIGRATIONS);
    // 至少有一条迁移：没有迁移时生产的 synchronize=false 意味着一张表都不会建
    expect(MIGRATIONS.length).toBeGreaterThan(0);
  });

  it('迁移台账表也守 teach_ 前缀（typeorm 默认叫 migrations）', () => {
    expect(buildDataSourceOptions({ ...ENV }).migrationsTableName).toBe(
      'teach_migrations',
    );
  });

  it('连接池参数照搬 PG_EXTRA（跨网络冷连接要保留空闲连接）', () => {
    const options = buildDataSourceOptions({ ...ENV });
    expect(options.extra).toEqual(PG_EXTRA);
    expect(options.logging).toEqual(['error']);
  });

  it('缺环境变量时在构造参数阶段就报错（而不是等到第一次查询）', () => {
    expect(() => buildDataSourceOptions({})).toThrow('未配置数据库地址');
  });
});
