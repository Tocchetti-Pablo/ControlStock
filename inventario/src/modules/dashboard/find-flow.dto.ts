import { IsDateString, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class FindFlowDto {
  @IsNotEmpty()
  @Type(() => Date)
  inicio: Date; 

  @IsNotEmpty()
  @Type(() => Date)
  fin: Date;   
}