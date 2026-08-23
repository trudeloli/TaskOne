import { Test, TestingModule } from "@nestjs/testing"
import { TasksController } from "./tasks.controller"
import { TasksService } from "./tasks.service"

function sessionFor(activeOrganizationId: string | undefined) {
  return {
    user: { id: "user-1" },
    session: { activeOrganizationId },
  } as never
}

describe("TasksController", () => {
  let controller: TasksController
  let service: {
    findAll: jest.Mock
    findOne: jest.Mock
    create: jest.Mock
    update: jest.Mock
    remove: jest.Mock
  }

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [{ provide: TasksService, useValue: service }],
    }).compile()

    controller = module.get<TasksController>(TasksController)
  })

  it("findAll passes the session's active organization to the service", () => {
    controller.findAll(sessionFor("org-1"))
    expect(service.findAll).toHaveBeenCalledWith("org-1")
  })

  it("findOne passes the active organization and id to the service", () => {
    controller.findOne(sessionFor("org-1"), "task-1")
    expect(service.findOne).toHaveBeenCalledWith("org-1", "task-1")
  })

  it("create forwards the DTO alongside the active organization", () => {
    const dto = { name: "New job" }
    controller.create(sessionFor("org-1"), dto)
    expect(service.create).toHaveBeenCalledWith("org-1", dto)
  })

  it("update forwards id and DTO alongside the active organization", () => {
    const dto = { name: "Renamed" }
    controller.update(sessionFor("org-1"), "task-1", dto)
    expect(service.update).toHaveBeenCalledWith("org-1", "task-1", dto)
  })

  it("remove passes the active organization and id to the service", () => {
    controller.remove(sessionFor("org-1"), "task-1")
    expect(service.remove).toHaveBeenCalledWith("org-1", "task-1")
  })
})
