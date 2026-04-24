import { Module } from '@nestjs/common';
import { Insumo } from './entities/insumo.entity';
import { InsumosService } from './insumos.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InsumosController } from './insumos.controller';
import { Categoria } from '../categorias/entities/categoria.entity';
import { Proveedor } from '../proveedores/entities/proveedor.entity';
import { Movimiento } from '../movimientos/entities/movimiento.entity';
import { MovimientoInsumo } from '../movimiento-insumo/entities/movimiento-insumo.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    Insumo,
    Categoria,
    Proveedor,
    Movimiento,
    MovimientoInsumo,])],
  controllers: [InsumosController],
  providers: [InsumosService],
  exports: [InsumosService],
})
export class InsumosModule {}
