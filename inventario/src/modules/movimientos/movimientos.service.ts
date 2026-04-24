// src/modules/movimientos/movimientos.service.ts

import { Injectable, NotFoundException } from '@nestjs/common'; // 🔑 Importar NotFoundException
import { CreateMovimientoDto } from './dto/create-movimiento.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Movimiento } from './entities/movimiento.entity';
import { Between, Repository } from 'typeorm';
import { MovimientoInsumoService } from '../movimiento-insumo/movimiento-insumo.service';

@Injectable()
export class MovimientosService {
  constructor(
    @InjectRepository(Movimiento)
    private readonly movimientoRepository: Repository<Movimiento>,
    private readonly movimientoInsumoService: MovimientoInsumoService,
  ) {}

  async create(createMovimientoDto: CreateMovimientoDto): Promise<Movimiento> {
    const movimiento = this.movimientoRepository.create({
      tipo_movimiento: createMovimientoDto.tipo_movimiento,
      motivo: createMovimientoDto.motivo,
      referencia: createMovimientoDto.referencia,
      fecha_movimiento: new Date(),
      activo: true,
    });

    const savedMovimiento = await this.movimientoRepository.save(movimiento);

    if (createMovimientoDto.movimientoInsumos?.length > 0) {
      await this.movimientoInsumoService.createMovimientoInsumos(
        createMovimientoDto.movimientoInsumos,
        savedMovimiento,
      );
    }

    return savedMovimiento;
  }

  async findAll() {
    // 🔑 Correcto: Solo lista los movimientos activos
    const movimientos = await this.movimientoRepository.find({
      where: { activo: true },
    });
    return movimientos;
  }

  async findOne(id: number): Promise<Movimiento> {
    const movimiento = await this.movimientoRepository.findOne({
      where: { movimiento_id: id }, // Correcto: Trae las relaciones para los detalles
      relations: ['movimientoInsumos', 'movimientoInsumos.insumo'],
    });

    if (!movimiento) {
      // 🔑 CORRECCIÓN: Usar NotFoundException
      throw new NotFoundException(`Movimiento con ID ${id} no encontrado 😢`);
    }

    return movimiento;
  }

  async findByFecha(inicio: Date, fin: Date) {
    // Aseguramos que el fin cubra todo el día
    const finDelDia = new Date(fin);
    const inicioDelDia = new Date(inicio);
    inicioDelDia.setHours(0, 0, 0, 0);
    finDelDia.setDate(finDelDia.getDate() + 1);
    finDelDia.setHours(23, 59, 59, 999);

    return this.movimientoRepository.find({
      where: {
        created_at: Between(inicioDelDia, finDelDia),
        activo: true, // 🔑 Opcional: Asegurar que el filtro por fecha solo traiga activos
      },
      order: { created_at: 'ASC' },
    });
  } 

 
}
