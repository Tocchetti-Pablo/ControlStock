// src/modules/dashboard/dashboard.module.ts

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Insumo } from '../insumos/entities/insumo.entity'; // Importar Entidad de Insumo
import { Movimiento } from '../movimientos/entities/movimiento.entity'; // Importar Entidad de Movimiento
import { MovimientoInsumo } from '../movimiento-insumo/entities/movimiento-insumo.entity';

@Module({
  imports: [
    // 🔑 Añadir los repositorios de entidades que necesitamos consultar
    TypeOrmModule.forFeature([Insumo, Movimiento, MovimientoInsumo]),
    // Si usas el Query Builder, solo necesitas las entidades.
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
