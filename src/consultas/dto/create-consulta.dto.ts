import { IsDateString, IsMongoId, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateConsultaDto {
  @IsMongoId()
  pacienteId: string;

  @IsMongoId()
  medicoId: string;

  @IsDateString()
  dataConsulta: string;

  @IsNumber()
  @Min(0)
  valorCobrado: number;

  @IsOptional()
  @IsString()
  observacoesMedicas?: string;
}
