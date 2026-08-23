"use client"

import { MagnifyingGlassIcon, PlusIcon } from "@phosphor-icons/react"
import type { Task } from "@workspace/contracts"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Card } from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"

const STATUS_CONFIG: Record<
  Task["status"],
  { label: string; className: string }
> = {
  QUOTE: {
    label: "Soumission",
    className: "bg-secondary text-secondary-foreground",
  },
  PLANNING: {
    label: "Planification",
    className: "bg-secondary text-secondary-foreground",
  },
  DESIGN: {
    label: "Conception",
    className: "bg-secondary text-secondary-foreground",
  },
  PENDING: {
    label: "En attente client",
    className: "bg-secondary text-secondary-foreground",
  },
  MAKE: {
    label: "Fabrication",
    className: "bg-primary/15 text-primary-foreground",
  },
  TO_DISPATCH: {
    label: "À expédier",
    className: "bg-primary/15 text-primary-foreground",
  },
  SHIPPING: {
    label: "Expédition",
    className: "bg-primary/15 text-primary-foreground",
  },
  BILLING: {
    label: "Facturation",
    className: "bg-primary/15 text-primary-foreground",
  },
  HOLD: { label: "En pause", className: "bg-warning/15 text-warning" },
  CANCELLED: {
    label: "Annulé",
    className: "bg-destructive/10 text-destructive",
  },
  COMPLETED: {
    label: "Complété",
    className: "bg-primary/20 text-primary-foreground",
  },
}

const dateFormatter = new Intl.DateTimeFormat("fr-CA", {
  day: "numeric",
  month: "short",
})

function formatDate(value: string | null) {
  if (!value) return "—"
  return dateFormatter.format(new Date(value))
}

function initials(name: string | null) {
  if (!name) return "?"
  const parts = name.trim().split(/\s+/)
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

function matchesQuery(task: Task, query: string) {
  const haystack = [task.name, task.clientName, task.revision]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
  return haystack.includes(query.toLowerCase())
}

export function TasksListClient() {
  const [tasks, setTasks] = useState<Task[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState("")

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
    let cancelled = false

    fetch(`${apiUrl}/tasks`, { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load tasks (${res.status})`)
        return res.json() as Promise<Task[]>
      })
      .then((data) => {
        if (!cancelled) setTasks(data)
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const filtered = useMemo(() => {
    if (!tasks) return []
    return query.trim() === ""
      ? tasks
      : tasks.filter((task) => matchesQuery(task, query))
  }, [tasks, query])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div className="flex items-baseline gap-3">
          <h1 className="text-[27px] leading-tight font-bold tracking-tight">
            Tâches
          </h1>
          {tasks && (
            <span className="text-sm text-muted-foreground">
              {filtered.length} tâche{filtered.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative w-64">
            <MagnifyingGlassIcon className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher une tâche…"
              className="pl-9"
            />
          </div>
          <Button>
            <PlusIcon />
            Nouvelle tâche
          </Button>
        </div>
      </div>

      <Card className="px-6 pt-2 pb-5">
        <div className="grid grid-cols-[2.2fr_1.3fr_1.05fr_0.95fr_1fr_1.3fr_0.5fr] gap-3 px-1 py-2.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          <div>Tâche</div>
          <div>Client</div>
          <div>Statut</div>
          <div>Priorité</div>
          <div>Échéance</div>
          <div>Responsable</div>
          <div>Qté</div>
        </div>

        {error ? (
          <p className="px-1 py-8 text-center text-sm text-destructive">
            Impossible de charger les tâches ({error}).
          </p>
        ) : !tasks ? (
          <p className="px-1 py-8 text-center text-sm text-muted-foreground">
            Chargement…
          </p>
        ) : filtered.length === 0 ? (
          <p className="px-1 py-8 text-center text-sm text-muted-foreground">
            Aucune tâche ne correspond à la recherche.
          </p>
        ) : (
          filtered.map((task) => {
            const status = STATUS_CONFIG[task.status]
            const subtitle = task.revision ? `Rev. ${task.revision}` : " "
            return (
              <Link
                key={task.id}
                href={`/tasks/${task.id}`}
                className="grid grid-cols-[2.2fr_1.3fr_1.05fr_0.95fr_1fr_1.3fr_0.5fr] items-center gap-3 border-t border-border px-1 py-3.5 transition-colors hover:bg-muted/50"
              >
                <div>
                  <div className="text-sm font-medium">{task.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {subtitle}
                  </div>
                </div>
                <div className="text-sm">{task.clientName ?? "—"}</div>
                <Badge
                  variant="outline"
                  className={cn("w-fit border-transparent", status.className)}
                >
                  {status.label}
                </Badge>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }, (_, index) => (
                    <span
                      key={index}
                      className={cn(
                        "size-1.5 rounded-full",
                        index < task.priority ? "bg-primary" : "bg-border"
                      )}
                    />
                  ))}
                </div>
                <div className="text-sm text-muted-foreground">
                  {formatDate(task.dueDate)}
                </div>
                <div className="flex items-center gap-2">
                  {task.assignee ? (
                    <>
                      <div className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-accent text-[10px] font-semibold text-accent-foreground">
                        {initials(task.assignee.name)}
                      </div>
                      <span className="text-sm">
                        {task.assignee.name ?? "Sans nom"}
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="size-6 shrink-0 rounded-lg border border-dashed border-border" />
                      <span className="text-sm text-muted-foreground">
                        Non assigné
                      </span>
                    </>
                  )}
                </div>
                <div className="text-sm text-muted-foreground">{task.qty}</div>
              </Link>
            )
          })
        )}
      </Card>
    </div>
  )
}
