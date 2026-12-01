import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Paciente, PacienteSchema } from './paciente.schema';
import { Consulta, ConsultaSchema } from '../consultas/consulta.schema';
import { PacientesController } from './pacientes.controller';
import { PacientesService } from './pacientes.service';

@Module({
  imports: [MongooseModule.forFeature([
      { name: Paciente.name, schema: PacienteSchema },
      { name: Consulta.name, schema: ConsultaSchema },
  ])],
  controllers: [PacientesController],
  providers: [PacientesService],
})
export class PacientesModule {}
