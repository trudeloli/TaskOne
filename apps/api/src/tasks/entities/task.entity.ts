import { ApiProperty } from "@nestjs/swagger"
import { TaskStatus } from "../../generated/prisma/client"

export class TaskAssigneeEntity {
  @ApiProperty()
  id!: string

  @ApiProperty({ nullable: true })
  name!: string | null
}

export class TaskEntity {
  @ApiProperty()
  id!: string

  @ApiProperty()
  organizationId!: string

  @ApiProperty()
  name!: string

  @ApiProperty({ nullable: true })
  clientName!: string | null

  @ApiProperty({ nullable: true })
  revision!: string | null

  @ApiProperty({ nullable: true })
  description!: string | null

  @ApiProperty({ nullable: true })
  receptionDate!: Date | null

  @ApiProperty({ nullable: true })
  dueDate!: Date | null

  @ApiProperty()
  priority!: number

  @ApiProperty({ nullable: true })
  assigneeId!: string | null

  @ApiProperty({ enum: TaskStatus })
  status!: TaskStatus

  @ApiProperty()
  qty!: number

  @ApiProperty()
  createdAt!: Date

  @ApiProperty()
  updatedAt!: Date

  @ApiProperty({ type: TaskAssigneeEntity, nullable: true })
  assignee!: TaskAssigneeEntity | null
}
