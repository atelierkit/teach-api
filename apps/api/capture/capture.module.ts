// 外部依赖
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
// 内部依赖
import { SharedModule } from '@shared';
import { CaptureImageEntity } from './capture-image.entity.js';

/**
 * 采集模块（M2 第一步：先建表）
 *
 * 现在只注册实体，`POST /capture` 与 `/capture/ping` 在下一步补上。
 * 注：`SharedModule` 需要在这里导入 —— 后续的 `ApiKeyGuard` 与 `StudentService` 都来自它。
 */
@Module({
  imports: [SharedModule, TypeOrmModule.forFeature([CaptureImageEntity])],
})
export class CaptureModule {}
