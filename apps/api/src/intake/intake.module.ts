import { Module } from '@nestjs/common';
import { MediaModule } from '../media/media.module';
import { IntakeController } from './intake.controller';
import { IntakeService } from './intake.service';

@Module({
  imports: [MediaModule],
  controllers: [IntakeController],
  providers: [IntakeService],
})
export class IntakeModule {}
