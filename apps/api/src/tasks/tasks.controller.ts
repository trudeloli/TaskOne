import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common"
import { ApiOkResponse, ApiTags } from "@nestjs/swagger"
import { RequireActiveOrg, Session } from "@thallesp/nestjs-better-auth"
import type { UserSession } from "@thallesp/nestjs-better-auth"
import { auth } from "../auth/auth"
import { TasksService } from "./tasks.service"
import { CreateTaskDto } from "./dto/create-task.dto"
import { UpdateTaskDto } from "./dto/update-task.dto"
import { TaskEntity } from "./entities/task.entity"

@ApiTags("tasks")
@Controller("tasks")
@RequireActiveOrg()
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  @ApiOkResponse({ type: TaskEntity, isArray: true })
  findAll(@Session() session: UserSession<typeof auth>) {
    return this.tasksService.findAll(session.session.activeOrganizationId!)
  }

  @Get(":id")
  @ApiOkResponse({ type: TaskEntity })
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
  @ApiOkResponse({ type: TaskEntity })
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
  @ApiOkResponse({ type: TaskEntity })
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
  @ApiOkResponse({ type: TaskEntity })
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
