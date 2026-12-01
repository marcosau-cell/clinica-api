import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';

export const STATUS_CONSULTA = ['Agendada', 'Realizada', 'Cancelada'];

@Schema({ timestamps: true, collection: 'consultas' })
export class Consulta {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Paciente', required: true })
  pacienteId: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Medico', required: true })
  medicoId: Types.ObjectId;

  @Prop({ required: true })
  dataConsulta: Date;

  @Prop({ required: true, min: 0 })
  valorCobrado: number;

  @Prop({ type: String, enum: STATUS_CONSULTA, default: 'Agendada', required: true })
  status: string;

  @Prop({ trim: true })
  observacoesMedicas: string;

  @Prop({ type: Date, default: null })
  deletedAt: Date | null;
}

export const ConsultaSchema = SchemaFactory.createForClass(Consulta);
