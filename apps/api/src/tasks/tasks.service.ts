import { Injectable, NotFoundException } from "@nestjs/common"
import { PrismaService } from "../prisma/prisma.service"
import { CreateTaskDto } from "./dto/create-task.dto"
import { UpdateTaskDto } from "./dto/update-task.dto"

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(organizationId: string) {
    return this.prisma.task.findMany({
      where: { organizationId },
      orderBy: [{ priority: "asc" }, { dueDate: "asc" }],
    })
  }

  async findOne(organizationId: string, id: string) {
    const task = await this.prisma.task.findFirst({
      where: { id, organizationId },
    })
    if (!task) {
      throw new NotFoundException(`Task ${id} not found`)
    }
    return task
  }

  create(organizationId: string, dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: { ...dto, organizationId },
    })
  }

  async update(organizationId: string, id: string, dto: UpdateTaskDto) {
    await this.findOne(organizationId, id)
    return this.prisma.task.update({
      where: { id },
      data: dto,
    })
  }

  async remove(organizationId: string, id: string) {
    await this.findOne(organizationId, id)
    return this.prisma.task.delete({
      where: { id },
    })
  }
}
