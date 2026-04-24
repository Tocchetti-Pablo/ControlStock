import { Categoria } from "src/modules/categorias/entities/categoria.entity";
import { MovimientoInsumo } from "src/modules/movimiento-insumo/entities/movimiento-insumo.entity";
import { Movimiento } from "src/modules/movimientos/entities/movimiento.entity";
import { Proveedor } from "src/modules/proveedores/entities/proveedor.entity";
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany } from "typeorm";

@Entity()
export class Insumo{

    @PrimaryGeneratedColumn()
    insumo_id: number;

    @Column('varchar',{
        length: 150,
    })
    nombre_insumo: string;

    @Column('varchar',{
        length: 100,
        unique: true,
    })
    sku: string;

    @Column({
        type: 'text',
        nullable: true,
    })
    descripcion: string;

    @Column('decimal',{
        precision: 10,
        scale: 2,
        unsigned: true,
    })
    precio_unitario: number;

    @Column('int',{
        default: 0,
        unsigned: true,
    })
    stock_actual: number;

    @Column('int',{
        default: 0,
        unsigned: true,
    })
    stock_minimo: number;

    @Column('boolean',{
        default: true,
    })
    activo: boolean;

    @Column('timestamp',{
        default: () => 'CURRENT_TIMESTAMP',
    })
    created_at: Date;

    @Column('timestamp',{
        default: () => 'CURRENT_TIMESTAMP',
        onUpdate: 'CURRENT_TIMESTAMP',
    })
    updated_at: Date;

    @Column('int')
    categoria_id: number;

    @Column('int')
    proveedor_id: number;

    @ManyToOne(() => Categoria, (categoria) => categoria.insumos)
    @JoinColumn({ name: 'categoria_id' })
    categoria: Categoria;

    @OneToMany(() => MovimientoInsumo, mi => mi.insumo)
    movimientoInsumos: MovimientoInsumo[];

    @ManyToOne(() => Proveedor, (proveedores) => proveedores.insumos)
    @JoinColumn({ name: 'proveedor_id' })
    proveedor: Proveedor;
}

