import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true, collection: 'pacientes' })
export class Paciente {
  @Prop({ required: true, trim: true })
  nome: string;

  @Prop({ required: true, min: 0 })
  idade: number;

  @Prop({ required: true, trim: true })
  convenio: string;

  @Prop({ default: 0, min: 0 })
  totalConsultasRealizadas: number;

  @Prop({ default: true })
  ativo: boolean;
}

export const PacienteSchema = SchemaFactory.createForClass(Paciente);
