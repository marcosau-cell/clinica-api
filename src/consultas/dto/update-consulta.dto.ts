import { PartialType, PickType } from '@nestjs/mapped-types';
import { IsString, ValidateIf } from 'class-validator';
import { CreateConsultaDto } from './create-consulta.dto';

export class UpdateConsultaDto extends PartialType(
  PickType(CreateConsultaDto, ['valorCobrado', 'observacoesMedicas'] as const),
  { skipNullProperties: false },
) {
  // Aceita a entrada para demonstrar o enum do schema no runValidators.
  // O service bloqueia qualquer alteração válida de status por esta rota.
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  status?: string;
}
