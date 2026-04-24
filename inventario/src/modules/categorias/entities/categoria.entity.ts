import { Insumo } from "src/modules/insumos/entities/insumo.entity";
import { InsumosController } from "src/modules/insumos/insumos.controller";
import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from "typeorm";
export const NumericBooleanTransformer = {
  // Transforma el valor de la DB a un valor en la entidad (se ejecuta al LEER)
  from: (dbValue: number): boolean => dbValue === 1,
  // Transforma el valor de la entidad a un valor en la DB (se ejecuta al ESCRIBIR/GUARDAR)
  to: (entityValue: boolean): number => (entityValue ? 1 : 0),
};


@Entity()
export class Categoria {
    @PrimaryGeneratedColumn()
    categoria_id: number;

    @Column('varchar',{
        length: 100,
    })
    nombre_categoria: string;

    @Column({
        type: 'tinyint', // Usar el tipo que almacena 1/0 en tu DB (o 'int', 'smallint')
        default: true, // TypeORM sabrá cómo convertir el booleano 'true'
        transformer: NumericBooleanTransformer,
    })
    activo: boolean;   

    @Column('timestamp',{
        default: () => 'CURRENT_TIMESTAMP',
    })
    created_at: Date;

    @OneToMany(() => Insumo, insumo => insumo.categoria)
    insumos: Insumo[];
}
