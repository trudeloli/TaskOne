import { Input } from "@workspace/ui/components/input"

export function Types() {
  return (
    <div className="flex w-64 flex-col gap-3">
      <Input type="text" placeholder="Task name" />
      <Input type="email" placeholder="m@example.com" />
      <Input type="password" placeholder="Password" />
      <Input type="number" placeholder="Quantity" />
    </div>
  )
}

export function States() {
  return (
    <div className="flex w-64 flex-col gap-3">
      <Input placeholder="Default" />
      <Input defaultValue="Filled value" />
      <Input placeholder="Disabled" disabled />
      <Input defaultValue="Invalid value" aria-invalid />
    </div>
  )
}
