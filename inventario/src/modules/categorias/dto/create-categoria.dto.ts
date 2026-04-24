import {
  MinLength,
  MaxLength,
  IsBoolean,
  IsString,
} from 'class-validator';

export class CreateCategoriaDto {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  nombre_categoria: string;

  @IsBoolean()
  activo?: boolean;
}
