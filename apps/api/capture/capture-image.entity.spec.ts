// 外部依赖
import { getMetadataArgsStorage } from 'typeorm';
import { describe, expect, it } from 'vitest';
// 内部依赖
import { CaptureImageEntity } from './capture-image.entity.js';

/** 元数据存储 */
const storage = getMetadataArgsStorage();

describe('CaptureImageEntity', () => {
  it('表名带 teach_ 前缀', () => {
    const table = storage.tables.find((item) => item.target === CaptureImageEntity);
    expect(table?.name).toBe('teach_capture_images');
  });

  it('去重键是 (student_id, dedupe_key) 的唯一索引', () => {
    // 注：这条是上传幂等的唯一保障 —— 索引写错不会报错，只会静默产生重复图片
    const index = storage.indices.find((item) => item.name === 'uniq_teach_capture_images');

    expect(index?.unique).toBe(true);
    expect(index?.columns).toEqual(['studentId', 'dedupeKey']);
  });

  it('学生补充说明原话单独存一列（错因的唯一来源，不能只存标签）', () => {
    const column = storage.columns.find(
      (item) => item.target === CaptureImageEntity && item.propertyName === 'note',
    );
    expect(column?.options.type).toBe('text');
  });
});
