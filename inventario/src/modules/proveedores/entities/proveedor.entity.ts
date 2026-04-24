import { Insumo } from "src/modules/insumos/entities/insumo.entity";
import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from "typeorm";

@Entity()
export class Proveedor {
    @PrimaryGeneratedColumn()
    proveedor_id: number;

    @Column('varchar',{
        length: 150,
        nullable: false,
    })
    nombre_proveedor: string;

    @Column('bigint',{
        unique: true,
        nullable: false,
    })
    cuit: number;

    @Column('varchar',{
        length: 20,
    })
    telefono: string;

    @Column('varchar',{
        length: 100,
    })
    email: string;

    @Column('varchar',{
        length: 250,

    })
    direccion: string;

    @Column('boolean',{
        default: true,
    })
    activo: boolean;    

    @Column('timestamp',{
        default: () => 'CURRENT_TIMESTAMP',
    })
    created_at: Date;

    @OneToMany(() => Insumo, (insumo) => insumo.proveedor)
    insumos: Insumo[];
}
