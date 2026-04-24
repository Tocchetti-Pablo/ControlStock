import { Transform, Type } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsOptional, IsString, MaxLength, MinLength, ValidateNested } from 'class-validator';
import { CreateMovimientoInsumoDto } from 'src/modules/movimiento-insumo/dto/create-movimiento-insumo.dto';
import { TipoMovimiento } from '../tipo-movimiento.enum';

export class CreateMovimientoDto {

    @Transform(({ value }) => value.charAt(0).toUpperCase() + value.slice(1).toLowerCase())
    @IsEnum(TipoMovimiento, { message: 'El tipo de movimiento debe ser Compra o Entrega' })
    tipo_movimiento: TipoMovimiento;

    @IsString()
    @MinLength(5)
    @MaxLength(150)
    @IsOptional()
    motivo: string;

    @IsString()
    @MinLength(3)
    @MaxLength(100)
    referencia: string;

    @IsBoolean()
    activo: boolean;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateMovimientoInsumoDto)
    movimientoInsumos: CreateMovimientoInsumoDto[];
}
