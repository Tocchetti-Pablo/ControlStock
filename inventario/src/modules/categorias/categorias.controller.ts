import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  BadRequestException,
  UsePipes,
  ValidationPipe,
  ParseBoolPipe,
} from '@nestjs/common';
import { CategoriasService } from './categorias.service';
import { CreateCategoriaDto } from './dto/create-categoria.dto';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';

@Controller('categorias')
export class CategoriasController {
  constructor(private readonly categoriasService: CategoriasService) {}

  @Post()
  async create(@Body() createCategoriaDto: CreateCategoriaDto) {
    return this.categoriasService.create(createCategoriaDto);
  }

  @Get()
  async findAll() {
    return this.categoriasService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoriasService.findOne(id);
  }
 
  @Get('buscar/nombre')
  async findNombre(
    @Query('nombre') nombre: string, 
    @Query('activo') activoString: string // 💡 Recibimos el valor como cadena (ej. "true" o "false" o "1" o "0")
  ) {
    if (!nombre) {
      throw new BadRequestException('Debe proporcionar el nombre para la búsqueda');
    }

    // 🏆 CONVERSIÓN NECESARIA: Convertimos el string a 1 o 0 (número) para el Service
    let activoNumber: number | undefined;

    // Convertimos solo si la cadena 'activo' está definida
    if (activoString !== undefined) {
        // Usamos una lógica robusta: "true" o "1" -> 1; cualquier otra cosa -> 0
        activoNumber = (activoString === 'true' || activoString === '1') ? 1 : 0;
    }

    // Llama al service con el nombre limpio y el número de estado
    return this.categoriasService.buscarNombreActivo(nombre.trim(), activoNumber);
  }
  

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoriaDto: UpdateCategoriaDto,
  ) {
    return this.categoriasService.update(id, updateCategoriaDto);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoriasService.remove(id);
  }
}
