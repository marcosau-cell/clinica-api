import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Consulta, STATUS_CONSULTA } from './consulta.schema';
import { Paciente } from '../pacientes/paciente.schema';
import { Medico } from '../medicos/medico.schema';
import { CreateConsultaDto } from './dto/create-consulta.dto';
import { UpdateConsultaDto } from './dto/update-consulta.dto';
import { FinalizarConsultaDto } from './dto/finalizar-consulta.dto';

@Injectable()
export class ConsultasService {
  constructor(
    @InjectModel(Consulta.name) private consultaModel: Model<Consulta>,
    @InjectModel(Paciente.name) private pacienteModel: Model<Paciente>,
    @InjectModel(Medico.name) private medicoModel: Model<Medico>,
  ) {}

  async create(dto: CreateConsultaDto) {
    const paciente = await this.pacienteModel.findById(dto.pacienteId);
    if (!paciente) throw new NotFoundException('Paciente não encontrado');
    if (!paciente.ativo) throw new BadRequestException('Paciente inativo');

    const medico = await this.medicoModel.findById(dto.medicoId);
    if (!medico) throw new NotFoundException('Médico não encontrado');
    if (!medico.ativo) throw new BadRequestException('Médico inativo');

    return this.consultaModel.create(dto);
  }

  findAll() {
    return this.consultaModel.find().exec();
  }

  async findOne(id: string) {
    const consulta = await this.consultaModel.findById(id);
    if (!consulta) throw new NotFoundException('Consulta não encontrada');
    return consulta;
  }

  async update(id: string, dto: UpdateConsultaDto) {
    await this.findOne(id);
    // Status válidos só podem ser alterados pelas rotas de controle.
    // Status inválidos serão rejeitados pelo enum do schema (runValidators).
    if (dto.status !== undefined && STATUS_CONSULTA.includes(dto.status)) {
      throw new BadRequestException('Use as rotas /finalizar ou /cancelar para alterar o status');
    }
    const consulta = await this.consultaModel.findByIdAndUpdate(
      id, { $set: dto }, { new: true, runValidators: true },
    );
    if (!consulta) throw new NotFoundException('Consulta não encontrada');
    return consulta;
  }

  async finalizar(id: string, dto: FinalizarConsultaDto = {}) {
    const consulta = await this.findOne(id);
    if (consulta.status !== 'Agendada') {
      throw new BadRequestException('Apenas consultas agendadas podem ser finalizadas');
    }

    // O filtro pelo status evita finalizar duas vezes simultaneamente.
    const atualizada = await this.consultaModel.findOneAndUpdate(
      { _id: id, status: 'Agendada' },
      { $set: {
        status: 'Realizada',
        ...(dto.observacoesMedicas !== undefined && { observacoesMedicas: dto.observacoesMedicas }),
      } },
      { new: true, runValidators: true },
    );
    if (!atualizada) {
      throw new BadRequestException('Apenas consultas agendadas podem ser finalizadas');
    }

    // $inc soma 1 ao contador, sem precisar ler e calcular o valor anterior.
    await this.pacienteModel.findByIdAndUpdate(
      atualizada.pacienteId, { $inc: { totalConsultasRealizadas: 1 } },
    );
    return atualizada;
  }

  async cancelar(id: string) {
    const consulta = await this.findOne(id);
    if (consulta.status === 'Realizada') {
      throw new BadRequestException('Não é possível cancelar um atendimento já finalizado');
    }
    if (consulta.status === 'Cancelada') return consulta;

    const atualizada = await this.consultaModel.findOneAndUpdate(
      { _id: id, status: 'Agendada' },
      { $set: { status: 'Cancelada', deletedAt: new Date() } },
      { new: true, runValidators: true },
    );
    if (!atualizada) {
      throw new BadRequestException('A consulta não está mais agendada');
    }
    return atualizada;
  }

  async remove(id: string) {
    const consulta = await this.findOne(id);
    if (consulta.status !== 'Cancelada') {
      throw new BadRequestException('Apenas consultas canceladas podem ser excluídas. Use a rota de cancelamento primeiro. Consultas realizadas não podem ser canceladas.');
    }
    await this.consultaModel.findByIdAndDelete(id);
  }
}
