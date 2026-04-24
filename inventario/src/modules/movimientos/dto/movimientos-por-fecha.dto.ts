import { Type } from 'class-transformer';
import { IsDate } from 'class-validator';

export class MovimientosPorFecha {
  @Type(() => Date)
  @IsDate()
  fechaInicio: Date;

  @Type(() => Date)
  @IsDate()
  fechaFin: Date;
}