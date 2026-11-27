// 外部依赖
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
// 内部依赖
import { SharedModule } from '@shared';
import { WrongQuestionEntity } from './wrong-question.entity.js';

/**
 * 错题模块（M2 第一步：先建表）
 *
 * 后续补：批量建题（`POST /capture/:imageId/questions`）、列表、确认、丢弃。
 */
@Module({
  imports: [SharedModule, TypeOrmModule.forFeature([WrongQuestionEntity])],
})
export class WrongQuestionModule {}
