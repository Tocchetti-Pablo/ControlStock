import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { InsumosModule } from './modules/insumos/insumos.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MovimientosModule } from './modules/movimientos/movimientos.module';
import { CategoriasModule } from './modules/categorias/categorias.module';
import { ProveedoresModule } from './modules/proveedores/proveedores.module';
import { MovimientoInsumoModule } from './modules/movimiento-insumo/movimiento-insumo.module';

// 🔑 NUEVA IMPORTACIÓN: Importar el DashboardModule
import { DashboardModule } from './modules/dashboard/dashboard.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: process.env.PASSWORD,
      database: process.env.DATABASE,
      autoLoadEntities: true,
      synchronize: true,
    }),
    InsumosModule,
    MovimientosModule,
    ProveedoresModule,
    CategoriasModule,
    MovimientoInsumoModule, // 🔑 AÑADIR: Incluir el DashboardModule para que sus controladores sean reconocidos

    DashboardModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
