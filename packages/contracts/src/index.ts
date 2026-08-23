import type { components } from "./types"

export type Task = components["schemas"]["TaskEntity"]
export type TaskAssignee = components["schemas"]["TaskAssigneeEntity"]
export type CreateTaskInput = components["schemas"]["CreateTaskDto"]
export type UpdateTaskInput = components["schemas"]["UpdateTaskDto"]

export type { components, operations, paths } from "./types"
