import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Consulta, ConsultaSchema } from './consulta.schema';
import { Paciente, PacienteSchema } from '../pacientes/paciente.schema';
import { Medico, MedicoSchema } from '../medicos/medico.schema';
import { ConsultasController } from './consultas.controller';
import { ConsultasService } from './consultas.service';

@Module({
  imports: [MongooseModule.forFeature([
      { name: Consulta.name, schema: ConsultaSchema },
      { name: Paciente.name, schema: PacienteSchema },
      { name: Medico.name, schema: MedicoSchema },
  ])],
  controllers: [ConsultasController],
  providers: [ConsultasService],
})
export class ConsultasModule {}
