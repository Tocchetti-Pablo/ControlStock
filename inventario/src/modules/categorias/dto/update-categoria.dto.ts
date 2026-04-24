import { PartialType } from '@nestjs/mapped-types';
import { CreateCategoriaDto } from './create-categoria.dto';
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateCategoriaDto extends PartialType(CreateCategoriaDto) {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  descripcion?: string;

  @IsString()
  @MaxLength(100)
  @IsOptional()
  nombre_categoria?: string;

  @IsBoolean()
  @IsOptional()
  activo?: boolean;
}
