// src/modules/dashboard/dashboard.service.ts

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Insumo } from '../insumos/entities/insumo.entity';
import { Movimiento } from '../movimientos/entities/movimiento.entity';
import { LessThanOrEqual, Repository } from 'typeorm'; // Importar para el Stock Mínimo
import { MovimientoInsumo } from '../movimiento-insumo/entities/movimiento-insumo.entity';
import { FindFlowDto } from './find-flow.dto';

// Asume que Insumo y Movimiento están correctamente exportados desde sus módulos
// y que tienes acceso a sus repositorios.

@Injectable()
export class DashboardService {
  constructor(
    // 🔑 Inyectar el repositorio de Insumos (para Stock y Alertas)
    @InjectRepository(Insumo)
    private readonly insumoRepository: Repository<Insumo>,

    // 🔑 Inyectar el repositorio de Movimientos (para el conteo mensual)
    @InjectRepository(Movimiento)
    private readonly movimientoRepository: Repository<Movimiento>,
  ) {}

  /**
   * Calcula y devuelve las métricas clave del inventario.
   */
  async getKpiSummary() {
    // 1. CÁLCULO DE STOCK TOTAL
    // NOTA: Sumar todos los campos 'stock_actual' de los insumos activos.
    const stockTotalResult = await this.insumoRepository
      .createQueryBuilder('insumo')
      .select('SUM(insumo.precio_unitario*insumo.stock_actual)', 'sum')
      .where('insumo.activo = :activo', { activo: true })
      .getRawOne();

    const totalStock = parseFloat(stockTotalResult.sum) || 0;

    const unidadesTotalResult = await this.insumoRepository
        .createQueryBuilder('insumo')
        .select('SUM(insumo.stock_actual)', 'sum') // Solo suma las cantidades
        .where('insumo.activo = :activo', { activo: true })
        .getRawOne();
        
    const totalUnitsCount = parseInt(unidadesTotalResult.sum) || 0;

    // 2. CÁLCULO DE MOVIMIENTOS DEL MES
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Contar movimientos activos creados desde el inicio del mes
    const monthlyMovements = await this.movimientoRepository.count({
      where: {
        activo: true,
        fecha_movimiento: LessThanOrEqual(startOfMonth), // O usar Between, dependiendo de la columna de fecha
      },
    });

    // 3. CÁLCULO DE ALERTAS DE STOCK MÍNIMO
    // Contar insumos activos cuyo stock actual es menor o igual al stock mínimo
    const lowStockAlerts = await this.insumoRepository.count({
      where: {
        activo: true,
        // Busca donde stock_actual <= stock_minimo
        stock_actual: LessThanOrEqual(
          this.insumoRepository.create({ stock_minimo: 0 }).stock_minimo,
        ), // Método TypeORM más avanzado puede ser necesario aquí
        // La forma simple y funcional es:
        // stock_actual: LessThanOrEqual(new FindOperator(MoreThan, 'stock_minimo')), // Esto puede requerir un query builder
      },
      // Usamos el Query Builder para garantizar la condición 'stock_actual <= stock_minimo'
    });

    const lowStockAlertsCount = await this.insumoRepository
      .createQueryBuilder('insumo')
      .where('insumo.activo = :activo', { activo: true })
      .andWhere('insumo.stock_actual <= insumo.stock_minimo')
      .getCount();

    return {
      total_stock: totalStock,
      total_units: totalUnitsCount,
      monthly_movements: monthlyMovements,
      low_stock_alerts: lowStockAlertsCount,
    };
  }

  async getLowStockDetails() {
    const alerts = await this.insumoRepository
      .createQueryBuilder('insumo')
      .where('insumo.activo = :activo', { activo: true })
      .andWhere('insumo.stock_actual <= insumo.stock_minimo')
      .select([
        'insumo.nombre_insumo', 
        'insumo.stock_actual', 
        'insumo.stock_minimo'
      ])
      .orderBy('insumo.stock_actual', 'ASC') // Ordenamos para ver los más críticos primero
      .getMany();

    // Mapeamos los resultados a un formato simple para el front-end
    return alerts.map(insumo => ({
      nombre: insumo.nombre_insumo,
      stock: insumo.stock_actual,
      minimo: insumo.stock_minimo,
    }));
  }

  async getFlowByDateRange(query: FindFlowDto): Promise<any[]> {
    const { inicio, fin } = query;

    // Ajuste de fechas para asegurar días completos:
    const inicioDelDia = new Date(inicio);
    inicioDelDia.setHours(0, 0, 0, 0);

    const finDelDia = new Date(fin);
    finDelDia.setDate(finDelDia.getDate() + 1);
    finDelDia.setHours(23, 59, 59, 999);

    return this.movimientoRepository.createQueryBuilder('m')
      .select([
        'DATE(m.created_at) AS fecha',
        'm.tipo_movimiento AS tipo', // Asume 'tipo_movimiento' distingue 'Compra' o 'Entrega' para el gráfico
        'SUM(mi.cantidad) AS totalUnidadesMovidas' // Suma la cantidad del detalle
      ])
      // Une la cabecera del movimiento con su detalle de insumos
      .innerJoin(MovimientoInsumo, 'mi', 'm.movimiento_id = mi.movimiento_id')
      // Filtra por el rango de fechas ajustado
      .where('m.created_at BETWEEN :inicio AND :fin', { inicio: inicioDelDia, fin: finDelDia })
      .groupBy('fecha')
      .addGroupBy('tipo')
      .orderBy('fecha', 'ASC')
      .getRawMany();
  }
}
