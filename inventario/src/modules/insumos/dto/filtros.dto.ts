import { IsBoolean, IsNumber, IsOptional, IsString } from "class-validator";

export class FilterInsumoDto {
  @IsOptional()
  @IsString()
  nombre?: string; // búsqueda parcial o exacta

  @IsOptional()
  @IsString()
  categoria?: string;

  @IsOptional()
  @IsNumber()
  stockMin?: number;

  @IsOptional()
  @IsNumber()
  stockMax?: number;

  @IsOptional()
  @IsBoolean()
  alertaReposicion?: boolean; // stock_actual < stock_minimo

  @IsOptional()
  @IsBoolean()
  activo?: boolean;

  @IsOptional()
  @IsNumber()
  diasSinMovimiento?: number; // últimos X días
}