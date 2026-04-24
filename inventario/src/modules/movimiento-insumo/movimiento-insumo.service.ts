import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MovimientoInsumo } from './entities/movimiento-insumo.entity';
import { Insumo } from '../insumos/entities/insumo.entity';
import { Movimiento } from '../movimientos/entities/movimiento.entity';
import { TipoMovimiento } from '../movimientos/tipo-movimiento.enum';

@Injectable()
export class MovimientoInsumoService {
 
  constructor(
    @InjectRepository(MovimientoInsumo) private readonly movimientoInsumoRepository: Repository<MovimientoInsumo>,
    @InjectRepository(Insumo) private readonly insumoRepository: Repository<Insumo>,
  ) {}

  async createMovimientoInsumos(dtoItems: any[], savedMovimiento: Movimiento,): Promise<MovimientoInsumo[]> {
  const movimientos: MovimientoInsumo[] = [];

  for (const item of dtoItems) {
    const tipo = savedMovimiento.tipo_movimiento as TipoMovimiento;
    const insumo = await this.validarYActualizarStock(item.insumo_id, item.cantidad, tipo);

    const movimientoInsumo = this.movimientoInsumoRepository.create({
      movimiento: savedMovimiento,
      insumo,
      cantidad: item.cantidad,
      precio_unitario_al_momento: insumo.precio_unitario,
      observaciones: item.observaciones,
      total: item.cantidad * insumo.precio_unitario,
    });

    movimientos.push(movimientoInsumo);
  }

  return await this.movimientoInsumoRepository.save(movimientos);
}

// Funciones auxiliares

private async validarYActualizarStock(
    insumo_id: number,
    cantidad: number,
    tipo_movimiento: TipoMovimiento,
  ): Promise<Insumo> {
    const insumo = await this.insumoRepository.findOneBy({ insumo_id });

    if (!insumo) {
      throw new Error(`Insumo ${insumo_id} no encontrado`);
    }

    if (!insumo.activo) {
      throw new Error(`El insumo ${insumo.nombre_insumo} está inactivo`);
    }

    
    if (tipo_movimiento === TipoMovimiento.ENTREGA) {
      if (insumo.stock_actual < cantidad) {
        throw new Error(`📉 Stock insuficiente para "${insumo.nombre_insumo}"`);
      }
      insumo.stock_actual -= cantidad;
    }else if (tipo_movimiento === TipoMovimiento.COMPRA){
      insumo.stock_actual += cantidad;
    }else{
      throw new Error(`❌ Tipo de movimiento inválido: ${tipo_movimiento}`);
    }
    return await this.insumoRepository.save(insumo);
  }
}
