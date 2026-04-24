import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateInsumoDto } from './dto/create-insumo.dto';
import { UpdateInsumoDto } from './dto/update-insumo.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Insumo } from './entities/insumo.entity';
import { Not, Repository } from 'typeorm';
import { Categoria } from '../categorias/entities/categoria.entity';
import { Proveedor } from '../proveedores/entities/proveedor.entity';
import { FilterInsumoDto } from './dto/filtros.dto';

@Injectable()
export class InsumosService {
  constructor(
    @InjectRepository(Insumo)
    private readonly insumoRepository: Repository<Insumo>,
    @InjectRepository(Categoria)
    private readonly categoriaRepository: Repository<Categoria>,
    @InjectRepository(Proveedor)
    private readonly proveedorRepository: Repository<Proveedor>,
  ) {}

  async create(createInsumoDto: CreateInsumoDto) {
    const { sku, categoria_id, proveedor_id } = createInsumoDto;

    await this.validarSkuUnico(sku);
    const categoria = await this.validarCategoriaActiva(categoria_id);
    const proveedor = await this.validarProveedorActivo(proveedor_id);

    const insumo = this.insumoRepository.create({
      ...createInsumoDto,
      created_at: new Date(),
      updated_at: new Date(),
    });

    return await this.insumoRepository.save(insumo);
  }

  async findAll() {
    return this.insumoRepository.find({
      // 🔑 CORRECCIÓN: Agregar la condición 'where' para filtrar
      //where: { activo: true },
      relations: ['categoria', 'proveedor'],
    });
  }

  async findOne(id: number) {
    const insumo = await this.insumoRepository.findOneBy({ insumo_id: id });

    if (!insumo) {
      throw new NotFoundException(`Insumo con ID ${id} no encontrado 😢`);
    }
    return insumo;
  }

  async buscarNombreInsumoActivo(nombre?: string, activo?: number){
    const query = this.insumoRepository.createQueryBuilder('insumo')
    let conditionAdded = false;

    if (nombre){
      query.where('LOWER(insumo.nombre_insumo) LIKE (:searchName)', {
            searchName: `%${nombre.toLowerCase()}%`,
        });
      conditionAdded = true;
    }
  
    if (activo !== undefined) {
        const whereClause = conditionAdded ? 'andWhere' : 'where';
        query[whereClause]('insumo.activo = :activo', { activo: activo });
        conditionAdded = true;
    }
  
    return query.getMany();
  }

  async update(id: number, updateInsumoDto: UpdateInsumoDto) {
    const insumo = await this.insumoRepository.preload({
      insumo_id: id,
      ...updateInsumoDto,
    });
    if (!insumo) {
      throw new NotFoundException(`Insumo con ID ${id} no encontrado 😢`);
    }
    return this.insumoRepository.save(insumo);
  }

  async remove(id: number) {
    const insumo = await this.findOne(id);

    insumo.activo = false;

    return await this.insumoRepository.save(insumo);
  }

  //----------Funciones adicionales----------//

  private async validarSkuUnico(sku: string) {
    const existente = await this.insumoRepository.findOneBy({ sku });
    if (existente) {
      throw new BadRequestException(`El SKU "${sku}" ya existe 🚫`);
    }
  }

  private async validarCategoriaActiva(
    categoria_id: number,
  ): Promise<Categoria> {
    const categoria = await this.categoriaRepository.findOneBy({
      categoria_id,
    });
    if (!categoria) {
      throw new BadRequestException(`La categoría no existe ❌`);
    }
    if (categoria.activo === false) {
      throw new BadRequestException(`La categoría está inactiva ❌`);
    }
    return categoria;
  }

  private async validarProveedorActivo(
    proveedor_id: number,
  ): Promise<Proveedor> {
    const proveedor = await this.proveedorRepository.findOneBy({
      proveedor_id,
    });
    if (!proveedor) {
      throw new BadRequestException(`El proveedor no existe ❌`);
    }
    if (proveedor.activo === false) {
      throw new BadRequestException(`El proveedor está inactivo ❌`);
    }
    return proveedor;
  }
}
