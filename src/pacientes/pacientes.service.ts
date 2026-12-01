import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Paciente } from './paciente.schema';
import { Consulta } from '../consultas/consulta.schema';
import { CreatePacienteDto } from './dto/create-paciente.dto';
import { UpdatePacienteDto } from './dto/update-paciente.dto';

@Injectable()
export class PacientesService {
  constructor(
    @InjectModel(Paciente.name) private pacienteModel: Model<Paciente>,
    @InjectModel(Consulta.name) private consultaModel: Model<Consulta>,
  ) {}

  create(dto: CreatePacienteDto) {
    return this.pacienteModel.create(dto);
  }

  findAll() {
    return this.pacienteModel.find({ ativo: true }).exec();
  }

  async findOne(id: string) {
    const paciente = await this.pacienteModel.findById(id);
    if (!paciente) throw new NotFoundException('Paciente não encontrado');
    return paciente;
  }

  async update(id: string, dto: UpdatePacienteDto) {
    const paciente = await this.pacienteModel.findByIdAndUpdate(
      id, { $set: dto }, { new: true, runValidators: true },
    );
    if (!paciente) throw new NotFoundException('Paciente não encontrado');
    return paciente;
  }

  async reativar(id: string) {
    const paciente = await this.pacienteModel.findByIdAndUpdate(
      id, { $set: { ativo: true } }, { new: true, runValidators: true },
    );
    if (!paciente) throw new NotFoundException('Paciente não encontrado');
    return paciente;
  }

  async remove(id: string) {
    await this.findOne(id);
    const consultaAgendada = await this.consultaModel.exists({
      pacienteId: id, status: 'Agendada',
    });
    if (consultaAgendada) {
      throw new BadRequestException('Não é possível desativar paciente com consultas agendadas');
    }
    // Soft delete: mantém o paciente e seu histórico no banco.
    await this.pacienteModel.findByIdAndUpdate(id, { $set: { ativo: false } });
  }
}
