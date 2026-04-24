import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Delete, // 🔑 AGREGAR Delete
  Patch,
  UsePipes,
  ValidationPipe, // 🔑 AGREGAR Patch
} from '@nestjs/common';
import { CreateMovimientoDto } from './dto/create-movimiento.dto';
import { MovimientosService } from './movimientos.service';

// Asumiendo que también existe un DTO para Update, lo importamos.
// import { UpdateMovimientoDto } from './dto/update-movimiento.dto';

@Controller('movimientos')
export class MovimientoController {
  constructor(private readonly movimientoService: MovimientosService) {}

  @Post()
  async crear(@Body() dto: CreateMovimientoDto) {
    return this.movimientoService.create(dto);
  }

  @Get()
  async findAll() {
    // 🔑 NOTA: Esta función ya está filtrando por 'activo: true' gracias a la corrección en el servicio.
    return this.movimientoService.findAll();
  }

  // 🔑 RUTA FALTANTE: Permite al frontend obtener el detalle por ID (para "Ver Detalles")
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    // La función findOne en el servicio ya trae las relaciones anidadas
    return this.movimientoService.findOne(id);
  }

  @Get('buscar/por-fecha')
  async porFecha(
    @Query('inicio') inicio: string, 
    @Query('fin') fin: string){

    const fechaInicio = new Date(inicio);
    const fechaFin = new Date (fin);

    fechaInicio.setHours(0, 0, 0, 0);
    fechaFin.setHours(23, 59, 59, 999);
    return this.movimientoService.findByFecha(fechaInicio, fechaFin);
  }

  // @Patch puede dejarse comentado si no se usa.
  /*@Patch(':id')
  update(@Param('id') id: string, @Body() updateMovimientoDto: UpdateMovimientoDto) {
    return this.movimientoService.update(+id, updateMovimientoDto);
  }*/
}
