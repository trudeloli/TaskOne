import Link from "next/link"
import { ArrowLeftIcon } from "@phosphor-icons/react/ssr"

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/tasks"
        className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        Tâches
      </Link>

      <div className="flex flex-col items-center justify-center gap-2 rounded-4xl bg-card py-24 text-center shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10">
        <h1 className="text-lg font-medium">Détail de la tâche</h1>
        <p className="text-sm text-muted-foreground">
          Tâche <span className="font-mono">{id}</span> — page à venir.
        </p>
      </div>
    </div>
  )
}
