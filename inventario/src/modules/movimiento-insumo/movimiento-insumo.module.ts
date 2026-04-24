import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MovimientoInsumo } from "./entities/movimiento-insumo.entity";
import { Insumo } from "../insumos/entities/insumo.entity";
import { MovimientoInsumoService } from "./movimiento-insumo.service";


@Module({
  imports: [TypeOrmModule.forFeature([MovimientoInsumo, Insumo])],
  providers: [MovimientoInsumoService],
  exports: [MovimientoInsumoService],
})
export class MovimientoInsumoModule {}

