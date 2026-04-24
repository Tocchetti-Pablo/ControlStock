import { IsString, IsNotEmpty, MinLength, Max, MaxLength, IsBoolean } from 'class-validator';

export class CreateProveedoreDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(150)
    nombre_proveedor: string;

    @IsNotEmpty()
    cuit: number;

    @IsString()
    @MaxLength(20)
    telefono: string;

    @IsString()
    @MaxLength(100)
    email: string;

    @IsString()
    @MaxLength(250)
    direccion: string;

    @IsBoolean()
    activo: boolean;
}
