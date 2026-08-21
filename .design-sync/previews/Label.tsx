import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"

export function Basic() {
  return <Label htmlFor="preview-label-basic">Task name</Label>
}

export function WithInput() {
  return (
    <div className="flex w-64 flex-col gap-2">
      <Label htmlFor="preview-label-input">Operator</Label>
      <Input id="preview-label-input" placeholder="Jane Doe" />
    </div>
  )
}
