import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoriaDto } from './dto/create-categoria.dto';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Categoria } from './entities/categoria.entity';
import { Repository } from 'typeorm';


@Injectable()
export class CategoriasService {
  constructor(
    @InjectRepository(Categoria)
    private readonly categoriaRepository: Repository<Categoria>,
  ) {}

  async create(createCategoriaDto: CreateCategoriaDto) {
    const categoria = this.categoriaRepository.create({
      ...createCategoriaDto,
      activo: createCategoriaDto.activo ?? true, // Valor predeterminado a true si no se proporciona para el frontend
      created_at: new Date(),
    });

    return await this.categoriaRepository.save(categoria);
  }

  async findAll() {
    return this.categoriaRepository.find();
  }

  async findOne(id: number) {
    const categoria = await this.categoriaRepository.findOneBy({
      categoria_id: id,
    }); // le agregue el await

    if (!categoria) {
      throw new NotFoundException(`Categoria con ID ${id} no encontrada 😢`);
    }

    return categoria;
  }

  async buscarNombreActivo(nombre: string, activo?: number){
    const query = await this.categoriaRepository
        .createQueryBuilder('categoria')
        .where('LOWER(categoria.nombre_categoria) LIKE LOWER(:nombre)', {
            nombre: `%${nombre.trim()}%`, // Búsqueda parcial e insensible a mayúsculas
        })

        if (activo !== undefined) {
        // Añade una condición extra (AND WHERE) si se proporciona el filtro 'activo'
        query.andWhere('categoria.activo = :activo', { activo: activo });
        }

        const categoria = await query.getMany(); // Usa getOne() para obtener una sola entidad

    if (!categoria) {
        throw new NotFoundException(`Categoria: " ${nombre} no encontrada`);
    }

    return categoria;
  }

  async update(id: number, updateCategoriaDto: UpdateCategoriaDto) {
    const categoria = await this.categoriaRepository.preload({
      categoria_id: id,
      ...updateCategoriaDto,
    });

    if (!categoria) {
      throw new NotFoundException(`Categoria con ID ${id} no encontrada 😢`);
    }

    return this.categoriaRepository.save(categoria);
  }

  async remove(id: number) {
    const categoria = await this.findOne(id);

    if (!categoria) {
      throw new NotFoundException(`Categoria con ID ${id} no encontrada 😢`);
    }

    categoria.activo = false;

    return await this.categoriaRepository.save(categoria);
  }
}
