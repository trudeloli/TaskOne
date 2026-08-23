import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common"
import { ApiTags } from "@nestjs/swagger"
import { RequireActiveOrg, Session } from "@thallesp/nestjs-better-auth"
import type { UserSession } from "@thallesp/nestjs-better-auth"
import { auth } from "../auth/auth"
import { TasksService } from "./tasks.service"
import { CreateTaskDto } from "./dto/create-task.dto"
import { UpdateTaskDto } from "./dto/update-task.dto"

@ApiTags("tasks")
@Controller("tasks")
@RequireActiveOrg()
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll(@Session() session: UserSession<typeof auth>) {
    return this.tasksService.findAll(session.session.activeOrganizationId!)
  }

  @Get(":id")
  findOne(
    @Session() session: UserSession<typeof auth>,
    @Param("id") id: string
  ) {
    return this.tasksService.findOne(
      session.session.activeOrganizationId!,
      id
    )
  }

  @Post()
  create(
    @Session() session: UserSession<typeof auth>,
    @Body() dto: CreateTaskDto
  ) {
    return this.tasksService.create(
      session.session.activeOrganizationId!,
      dto
    )
  }

  @Patch(":id")
  update(
    @Session() session: UserSession<typeof auth>,
    @Param("id") id: string,
    @Body() dto: UpdateTaskDto
  ) {
    return this.tasksService.update(
      session.session.activeOrganizationId!,
      id,
      dto
    )
  }

  @Delete(":id")
  remove(
    @Session() session: UserSession<typeof auth>,
    @Param("id") id: string
  ) {
    return this.tasksService.remove(
      session.session.activeOrganizationId!,
      id
    )
  }
}
