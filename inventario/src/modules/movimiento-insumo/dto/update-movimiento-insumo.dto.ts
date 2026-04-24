import { PartialType } from '@nestjs/mapped-types';
import { CreateMovimientoInsumoDto } from './create-movimiento-insumo.dto';

export class UpdateMovimientoInsumoDto extends PartialType(CreateMovimientoInsumoDto) {}
