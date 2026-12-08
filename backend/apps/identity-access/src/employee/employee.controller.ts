import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Roles, RolesGuard } from '@app/common';
import { BatchEmployeeDto } from './dto/batch.dto';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { EmployeeService } from './employee.service';
import { ListEmployeeDto } from './dto/list-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';

@Controller('employees')
@UseGuards(RolesGuard)
@Roles('HRD')
export class EmployeeController {
  constructor(private employees: EmployeeService) { }

  @Get()
  list(@Query() q: ListEmployeeDto) {
    return this.employees.list(q);
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return { data: await this.employees.getById(id) };
  }

  @Post()
  async create(@Headers('x-user-id') actorId: string, @Body() dto: CreateEmployeeDto) {
    return { data: await this.employees.create(actorId, dto) };
  }

  @Patch(':id')
  async update(
    @Headers('x-user-id') actorId: string,
    @Param('id') id: string,
    @Body() dto: UpdateEmployeeDto,
  ) {
    return { data: await this.employees.update(actorId, id, dto) };
  }
}


@Controller('internal/employees')
export class InternalEmployeeController {
  constructor(private employees: EmployeeService) { }

  @Post('batchGet')
  @HttpCode(200)
  batch(@Body() dto: BatchEmployeeDto) {
    return this.employees.batch(dto.employeeIds);
  }
}
