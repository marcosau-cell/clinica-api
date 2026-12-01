import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Medico, MedicoSchema } from './medico.schema';
import { Consulta, ConsultaSchema } from '../consultas/consulta.schema';
import { MedicosController } from './medicos.controller';
import { MedicosService } from './medicos.service';

@Module({
  imports: [MongooseModule.forFeature([
      { name: Medico.name, schema: MedicoSchema },
      { name: Consulta.name, schema: ConsultaSchema },
  ])],
  controllers: [MedicosController],
  providers: [MedicosService],
})
export class MedicosModule {}
