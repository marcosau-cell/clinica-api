import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Medico } from './medico.schema';
import { Consulta } from '../consultas/consulta.schema';
import { CreateMedicoDto } from './dto/create-medico.dto';
import { UpdateMedicoDto } from './dto/update-medico.dto';

@Injectable()
export class MedicosService {
  private readonly logger = new Logger(MedicosService.name);

  constructor(
    @InjectModel(Medico.name) private medicoModel: Model<Medico>,
    @InjectModel(Consulta.name) private consultaModel: Model<Consulta>,
  ) {}

  create(dto: CreateMedicoDto) {
    return this.medicoModel.create(dto);
  }

  findAll() {
    return this.medicoModel.find().exec();
  }

  async findOne(id: string) {
    const medico = await this.medicoModel.findById(id);
    if (!medico) throw new NotFoundException('Médico não encontrado');
    return medico;
  }

  async update(id: string, dto: UpdateMedicoDto) {
    const medico = await this.medicoModel.findByIdAndUpdate(
      id, { $set: dto }, { new: true, runValidators: true },
    );
    if (!medico) throw new NotFoundException('Médico não encontrado');
    if (dto.valorConsulta !== undefined && dto.valorConsulta < 50) {
      this.logger.warn('Atenção: Valor de consulta abaixo do piso da clínica.');
    }
    return medico;
  }

  async remove(id: string) {
    const medico = await this.findOne(id);
    if (medico.protegido) {
      throw new BadRequestException('Registro protegido do sistema não pode ser excluído');
    }
    if (await this.consultaModel.exists({ medicoId: id })) {
      throw new BadRequestException('Médico possui histórico de atendimentos e não pode ser removido fisicamente');
    }
    await this.medicoModel.findByIdAndDelete(id);
  }
}
