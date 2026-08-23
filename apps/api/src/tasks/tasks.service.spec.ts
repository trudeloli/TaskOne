import { NotFoundException } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import { PrismaService } from "../prisma/prisma.service"
import { TasksService } from "./tasks.service"

describe("TasksService", () => {
  let service: TasksService
  let prisma: {
    task: {
      findMany: jest.Mock
      findFirst: jest.Mock
      create: jest.Mock
      update: jest.Mock
      delete: jest.Mock
    }
  }

  const organizationId = "org-1"
  const include = { assignee: { include: { user: true } } }

  beforeEach(async () => {
    prisma = {
      task: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [TasksService, { provide: PrismaService, useValue: prisma }],
    }).compile()

    service = module.get<TasksService>(TasksService)
  })

  it("findAll scopes the query by organizationId and orders by priority then dueDate", async () => {
    prisma.task.findMany.mockResolvedValue([])

    await service.findAll(organizationId)

    expect(prisma.task.findMany).toHaveBeenCalledWith({
      where: { organizationId },
      orderBy: [{ priority: "asc" }, { dueDate: "asc" }],
      include,
    })
  })

  it("findAll maps the included assignee down to { id, name }", async () => {
    prisma.task.findMany.mockResolvedValue([
      {
        id: "task-1",
        organizationId,
        assignee: { id: "member-1", user: { name: "F. Polonia" } },
      },
    ])

    const result = await service.findAll(organizationId)

    expect(result[0]?.assignee).toEqual({ id: "member-1", name: "F. Polonia" })
  })

  it("findOne scopes the lookup by organizationId and id", async () => {
    const task = { id: "task-1", organizationId, assignee: null }
    prisma.task.findFirst.mockResolvedValue(task)

    await expect(service.findOne(organizationId, "task-1")).resolves.toEqual({
      id: "task-1",
      organizationId,
      assignee: null,
    })
    expect(prisma.task.findFirst).toHaveBeenCalledWith({
      where: { id: "task-1", organizationId },
      include,
    })
  })

  it("findOne throws NotFoundException when the task isn't found in this org", async () => {
    prisma.task.findFirst.mockResolvedValue(null)

    await expect(service.findOne(organizationId, "missing")).rejects.toThrow(
      NotFoundException
    )
  })

  it("create always injects the organizationId from the caller, not the DTO", async () => {
    const dto = { name: "New job" }
    prisma.task.create.mockResolvedValue({
      id: "task-1",
      ...dto,
      assignee: null,
    })

    await service.create(organizationId, dto)

    expect(prisma.task.create).toHaveBeenCalledWith({
      data: { ...dto, organizationId },
      include,
    })
  })

  it("update checks tenant-scoped existence before writing", async () => {
    const existing = { id: "task-1", organizationId, assignee: null }
    prisma.task.findFirst.mockResolvedValue(existing)
    prisma.task.update.mockResolvedValue({
      ...existing,
      name: "Renamed",
    })

    await service.update(organizationId, "task-1", { name: "Renamed" })

    expect(prisma.task.findFirst).toHaveBeenCalledWith({
      where: { id: "task-1", organizationId },
      include,
    })
    expect(prisma.task.update).toHaveBeenCalledWith({
      where: { id: "task-1" },
      data: { name: "Renamed" },
      include,
    })
  })

  it("update throws NotFoundException instead of writing when out of tenant scope", async () => {
    prisma.task.findFirst.mockResolvedValue(null)

    await expect(
      service.update(organizationId, "other-org-task", { name: "x" })
    ).rejects.toThrow(NotFoundException)
    expect(prisma.task.update).not.toHaveBeenCalled()
  })

  it("remove checks tenant-scoped existence before deleting", async () => {
    const existing = { id: "task-1", organizationId, assignee: null }
    prisma.task.findFirst.mockResolvedValue(existing)
    prisma.task.delete.mockResolvedValue(existing)

    await service.remove(organizationId, "task-1")

    expect(prisma.task.delete).toHaveBeenCalledWith({
      where: { id: "task-1" },
      include,
    })
  })
})
