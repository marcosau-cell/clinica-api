import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreatePacienteDto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsInt()
  @Min(0)
  idade: number;

  @IsString()
  @IsNotEmpty()
  convenio: string;
}
