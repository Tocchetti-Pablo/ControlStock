import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query } from '@nestjs/common';
import { InsumosService } from './insumos.service';
import { CreateInsumoDto } from './dto/create-insumo.dto';
import { UpdateInsumoDto } from './dto/update-insumo.dto';
import { FilterInsumoDto } from './dto/filtros.dto';

@Controller('insumos')
export class InsumosController {
  constructor(private readonly insumosService: InsumosService) {}

  @Post()
  async create(@Body() createInsumoDto: CreateInsumoDto) {
    return this.insumosService.create(createInsumoDto);
  }

  @Get()
  async findAll() {
    return this.insumosService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.insumosService.findOne(id);
  }

  @Get('buscar/insumo')
  async findNombre(
    @Query('nombre') nombre?: string, 
    @Query('activo') activoString?: string // 💡 Recibimos el valor como cadena (ej. "true" o "false" o "1" o "0")
  ) {
  
    const nombreLimpio = nombre ? nombre.trim() : undefined;
    // 🏆 CONVERSIÓN NECESARIA: Convertimos el string a 1 o 0 (número) para el Service
    let activoNumber: number | undefined;
    
    // Convertimos solo si la cadena 'activo' está definida
    if (activoString !== undefined) {
      // Usamos una lógica robusta: "true" o "1" -> 1; cualquier otra cosa -> 0
      activoNumber = (activoString === 'true' || activoString === '1') ? 1 : 0;
    }
    
    // Llama al service con el nombre limpio y el número de estado
    return this.insumosService.buscarNombreInsumoActivo(nombreLimpio, activoNumber);
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() updateInsumoDto: UpdateInsumoDto) {
    return this.insumosService.update(id, updateInsumoDto);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.insumosService.remove(id);
  }
}
