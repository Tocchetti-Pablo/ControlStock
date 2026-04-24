import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProveedoreDto } from './dto/create-proveedore.dto';
import { UpdateProveedoreDto } from './dto/update-proveedore.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Proveedor } from './entities/proveedor.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ProveedoresService {
  constructor(
    @InjectRepository(Proveedor)
    private readonly proveedorRepository: Repository<Proveedor>,
  ) {}

  async create(createProveedoreDto: CreateProveedoreDto) {
    const proveedor = this.proveedorRepository.create({
      ...createProveedoreDto,
      created_at: new Date(),
    });

    return await this.proveedorRepository.save(proveedor);
  }

  async findAll() {
    // 🔑 CORRECCIÓN: Agregar la condición 'where' para filtrar solo los activos
    const proveedores = await this.proveedorRepository.find({
      //where: { activo: true }, // Filtrar solo proveedores activos
    });
    return proveedores;
  }

  async findOne(id: number) {
    const proveedor = await this.proveedorRepository.findOneBy({
      proveedor_id: id,
    });

    if (!proveedor) {
      throw new Error(`Proveedor con ID ${id} no encontrado 😢`);
    }

    return proveedor;
  }

  async buscarNombreProvActivo(nombre?: string, activo?: number){
    const query = await this.proveedorRepository.createQueryBuilder('proveedor')
    let conditionAdded = false;

    if (nombre){
      query.where('LOWER(proveedor.nombre_proveedor) LIKE LOWER(:nombre)', {
            nombre: `%${nombre.trim()}%`,
        });
      conditionAdded = true;
    }
  
    if (activo !== undefined) {
        const whereClause = conditionAdded ? 'andWhere' : 'where';
        query[whereClause]('proveedor.activo = :activo', { activo: activo });
        conditionAdded = true;
    }
  
    return query.getMany();
  }

  async update(id: number, updateProveedoreDto: UpdateProveedoreDto) {
    const proveedor = await this.proveedorRepository.preload({
      proveedor_id: id,
      ...updateProveedoreDto,
    });

    if (!proveedor) {
      throw new Error(`Proveedor con ID ${id} no encontrado 😢`);
    }

    return this.proveedorRepository.save(proveedor);
  }

  async remove(id: number) {
    const proveedor = await this.findOne(id);

    if (!proveedor) {
      throw new Error(`Proveedor con ID ${id} no encontrado 😢`);
    }
    proveedor.activo = false;

    return await this.proveedorRepository.save(proveedor);
  }
}
