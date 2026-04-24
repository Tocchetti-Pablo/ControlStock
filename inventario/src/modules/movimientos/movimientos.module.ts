import { Module } from '@nestjs/common';
import { MovimientosService } from './movimientos.service';
import { MovimientoController} from './movimientos.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Movimiento } from './entities/movimiento.entity';
import { MovimientoInsumoModule } from '../movimiento-insumo/movimiento-insumo.module';

@Module({
  imports: [TypeOrmModule.forFeature([Movimiento]),
            MovimientoInsumoModule],
  controllers: [MovimientoController],
  providers: [MovimientosService],
  exports: [MovimientosService],
})
export class MovimientosModule {}
