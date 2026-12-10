import { Module } from '@nestjs/common';
import { StorageService } from './storage.service';
import { UploadService } from './upload.service';

@Module({
  providers: [StorageService, UploadService],
  exports: [StorageService, UploadService],
})
export class MediaModule {}
