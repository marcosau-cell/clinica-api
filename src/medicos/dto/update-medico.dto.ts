import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateMedicoDto } from './create-medico.dto';

export class UpdateMedicoDto extends PartialType(
  OmitType(CreateMedicoDto, ['protegido'] as const),
  { skipNullProperties: false },
) {}
