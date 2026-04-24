import e from "express";
import { Insumo } from "src/modules/insumos/entities/insumo.entity";
import { Movimiento } from "src/modules/movimientos/entities/movimiento.entity";
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class MovimientoInsumo {
    @PrimaryGeneratedColumn()
    movimiento_insumo_id: number;

    @Column('decimal', { 
        precision: 10, 
        scale: 2 
    })
    cantidad: number;

    @Column('decimal', { 
        precision: 10, 
        scale: 2 
    })
    precio_unitario_al_momento: number;

    @Column('text', { 
        nullable: true
    })
    observaciones: string;

    @Column('int',{
        nullable: true,
    })
    total: number;

    @Column('int')
    insumo_id: number;

    @ManyToOne(() => Movimiento, movimiento => movimiento.movimientoInsumos, {onDelete: 'CASCADE'})

    @JoinColumn({ name: 'movimiento_id' })
    movimiento: Movimiento;

    @ManyToOne(() => Insumo, insumo => insumo.movimientoInsumos, {eager: true})
    @JoinColumn({ name: 'insumo_id' })
    insumo: Insumo;

}
