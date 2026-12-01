import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { ConsultasService } from './consultas.service';
import { CreateConsultaDto } from './dto/create-consulta.dto';
import { UpdateConsultaDto } from './dto/update-consulta.dto';
import { FinalizarConsultaDto } from './dto/finalizar-consulta.dto';

@Controller('consultas')
export class ConsultasController {
  constructor(private readonly service: ConsultasService) {}

  @Post()
  create(@Body() dto: CreateConsultaDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id/finalizar')
  finalizar(@Param('id') id: string, @Body() dto: FinalizarConsultaDto) {
    return this.service.finalizar(id, dto);
  }

  @Patch(':id/cancelar')
  cancelar(@Param('id') id: string) {
    return this.service.cancelar(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateConsultaDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string) {
    await this.service.remove(id);
  }
}
