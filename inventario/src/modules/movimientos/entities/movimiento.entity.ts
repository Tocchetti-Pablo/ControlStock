import { MovimientoInsumo } from "src/modules/movimiento-insumo/entities/movimiento-insumo.entity";
import { Entity ,Column, PrimaryGeneratedColumn, OneToMany, ManyToOne } from "typeorm";
import { TipoMovimiento } from "../tipo-movimiento.enum";

@Entity()
export class Movimiento {
    @PrimaryGeneratedColumn()
    movimiento_id: number;

    @Column({
        type: 'enum',
        enum: TipoMovimiento
    })
    tipo_movimiento: TipoMovimiento;

    @Column('timestamp',{
        default: () => 'CURRENT_TIMESTAMP',
    })
    fecha_movimiento: Date;

    @Column('varchar',{
        length: 150,
        nullable: true,
    })
    motivo: string;

    @Column('varchar',{
        length: 100,
        nullable: true,
    })
    referencia: string;

    @Column('boolean',{
        default: true,
    })
    activo: boolean;

    @Column('timestamp',{
        default: () => 'CURRENT_TIMESTAMP',
    })
    created_at: Date;


    @OneToMany(() => MovimientoInsumo, (movimientoInsumo) => movimientoInsumo.movimiento, {eager:true},)

    movimientoInsumos: MovimientoInsumo[];
}
