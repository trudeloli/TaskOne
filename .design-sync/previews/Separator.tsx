import { Separator } from "@workspace/ui/components/separator"

export function Horizontal() {
  return (
    <div className="flex w-64 flex-col gap-3">
      <div className="text-sm">Section one</div>
      <Separator />
      <div className="text-sm">Section two</div>
    </div>
  )
}

export function Vertical() {
  return (
    <div className="flex h-12 items-center gap-3">
      <div className="text-sm">Left</div>
      <Separator orientation="vertical" />
      <div className="text-sm">Right</div>
    </div>
  )
}
