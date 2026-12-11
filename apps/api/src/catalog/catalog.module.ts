import { Module } from '@nestjs/common';
import { MediaModule } from '../media/media.module';
import { AdminProductsController } from './admin-products.controller';
import { CatalogService } from './catalog.service';
import { StoreController } from './store.controller';

@Module({
  imports: [MediaModule],
  controllers: [StoreController, AdminProductsController],
  providers: [CatalogService],
})
export class CatalogModule {}
