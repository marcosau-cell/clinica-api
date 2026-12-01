import { IsString, ValidateIf } from 'class-validator';

export class FinalizarConsultaDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  observacoesMedicas?: string;
}
