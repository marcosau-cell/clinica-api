import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true, collection: 'medicos' })
export class Medico {
  @Prop({ required: true, trim: true })
  nome: string;

  @Prop({ required: true, trim: true })
  especialidade: string;

  @Prop({ required: true, min: 0 })
  valorConsulta: number;

  @Prop({ default: true })
  ativo: boolean;

  @Prop({ default: false })
  protegido: boolean;
}

export const MedicoSchema = SchemaFactory.createForClass(Medico);
