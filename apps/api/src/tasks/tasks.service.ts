import { Injectable, NotFoundException } from "@nestjs/common"
import { Prisma } from "../generated/prisma/client"
import { PrismaService } from "../prisma/prisma.service"
import { CreateTaskDto } from "./dto/create-task.dto"
import { UpdateTaskDto } from "./dto/update-task.dto"
import { TaskEntity } from "./entities/task.entity"

const taskInclude = {
  assignee: { include: { user: true } },
} satisfies Prisma.TaskInclude

type TaskWithAssignee = Prisma.TaskGetPayload<{ include: typeof taskInclude }>

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string): Promise<TaskEntity[]> {
    const tasks = await this.prisma.task.findMany({
      where: { organizationId },
      orderBy: [{ priority: "asc" }, { dueDate: "asc" }],
      include: taskInclude,
    })
    return tasks.map((task) => this.toEntity(task))
  }

  async findOne(organizationId: string, id: string): Promise<TaskEntity> {
    const task = await this.prisma.task.findFirst({
      where: { id, organizationId },
      include: taskInclude,
    })
    if (!task) {
      throw new NotFoundException(`Task ${id} not found`)
    }
    return this.toEntity(task)
  }

  async create(
    organizationId: string,
    dto: CreateTaskDto
  ): Promise<TaskEntity> {
    const task = await this.prisma.task.create({
      data: { ...dto, organizationId },
      include: taskInclude,
    })
    return this.toEntity(task)
  }

  async update(
    organizationId: string,
    id: string,
    dto: UpdateTaskDto
  ): Promise<TaskEntity> {
    await this.findOne(organizationId, id)
    const task = await this.prisma.task.update({
      where: { id },
      data: dto,
      include: taskInclude,
    })
    return this.toEntity(task)
  }

  async remove(organizationId: string, id: string): Promise<TaskEntity> {
    await this.findOne(organizationId, id)
    const task = await this.prisma.task.delete({
      where: { id },
      include: taskInclude,
    })
    return this.toEntity(task)
  }

  private toEntity(task: TaskWithAssignee): TaskEntity {
    const { assignee, ...rest } = task
    return {
      ...rest,
      assignee: assignee ? { id: assignee.id, name: assignee.user.name } : null,
    }
  }
}
