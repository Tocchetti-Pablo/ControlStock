import { Type } from "class-transformer";
import { IsNumber, IsOptional, IsString, MaxLength, Min, MinLength } from "class-validator";

export class CreateMovimientoInsumoDto {
    @IsNumber()
    @IsOptional()
    insumo_id?: number;

    @IsNumber()
    @Min(0)
    cantidad: number;

    @IsString()
    @MinLength(5)
    @MaxLength(500)
    @IsOptional()
    observaciones?: string;
}
