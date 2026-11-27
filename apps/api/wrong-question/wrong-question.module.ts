// 外部依赖
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
// 内部依赖
import { SharedModule } from '@shared';
import { CaptureImageEntity } from '../capture/capture-image.entity.js';
import { CaptureQuestionController } from './capture-question.controller.js';
import { WrongQuestionEntity } from './wrong-question.entity.js';
import { WrongQuestionService } from './wrong-question.service.js';

/**
 * 错题模块
 *
 * 已完成：三张表（M2 第一步）、批量切题入库（`POST /capture/:imageId/questions`）。
 * 待补（M3）：列表、详情、确认、丢弃。
 *
 * 注：`CaptureImageEntity` 注册在这里，是因为提交题目时要校验「这张图是不是本 Key 的学生」
 * 并把图片状态推进到 `parsed` —— 采集模块不需要为此反向依赖错题模块。
 */
@Module({
  imports: [
    SharedModule,
    TypeOrmModule.forFeature([WrongQuestionEntity, CaptureImageEntity]),
  ],
  controllers: [CaptureQuestionController],
  providers: [WrongQuestionService],
  exports: [WrongQuestionService],
})
export class WrongQuestionModule {}
