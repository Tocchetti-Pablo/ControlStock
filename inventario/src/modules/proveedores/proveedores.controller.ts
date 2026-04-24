import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query, BadRequestException} from '@nestjs/common';
import { ProveedoresService } from './proveedores.service';
import { CreateProveedoreDto } from './dto/create-proveedore.dto';
import { UpdateProveedoreDto } from './dto/update-proveedore.dto';

@Controller('proveedores')
export class ProveedoresController {
  constructor(private readonly proveedoresService: ProveedoresService) {}

  @Post()
  async create(@Body() createProveedoreDto: CreateProveedoreDto) {
    return this.proveedoresService.create(createProveedoreDto);
  }

  @Get()
  async findAll() {
    return this.proveedoresService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: string) {
    return this.proveedoresService.findOne(+id);
  }

  @Get('buscar/proveedor')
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
    return this.proveedoresService.buscarNombreProvActivo(nombreLimpio, activoNumber);
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: string, @Body() updateProveedoreDto: UpdateProveedoreDto) {
      return this.proveedoresService.update(+id, updateProveedoreDto);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: string) {
    return this.proveedoresService.remove(+id);
  }
}
