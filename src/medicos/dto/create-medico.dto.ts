import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateMedicoDto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsString()
  @IsNotEmpty()
  especialidade: string;

  @IsNumber()
  @Min(0)
  valorConsulta: number;

  // Permitido no POST para testar a proteção neste exercício.
  @IsOptional()
  @IsBoolean()
  protegido?: boolean;
}
