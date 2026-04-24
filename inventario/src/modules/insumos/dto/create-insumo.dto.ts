import {
  IsInt,
  MinLength,
  MaxLength,
  IsNumber,
  IsBoolean,
  IsString,
  Min,
  IsOptional,
  IsPositive,
} from 'class-validator';

export class CreateInsumoDto {
  @IsString()
  @MinLength(3)
  @MaxLength(150)
  nombre_insumo: string

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  sku: string;

  @IsString()
  @MinLength(0)
  @MaxLength(500)
  @IsOptional()
  descripcion?: string;

  @IsNumber()
  @Min(0)
  precio_unitario: number;

  @IsInt()
  @Min(0)
  stock_actual: number;

  @IsInt()
  @Min(0)
  stock_minimo: number;

  @IsBoolean()
  activo: boolean;

  @IsNumber()
  @IsPositive()
  categoria_id: number;

  @IsNumber()
  @IsPositive()
  proveedor_id: number;
}
