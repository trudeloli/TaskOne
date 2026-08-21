import { Button } from "@workspace/ui/components/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"

export function Basic() {
  return (
    <TooltipProvider>
      <Tooltip defaultOpen>
        <TooltipTrigger render={<Button variant="outline">Hover me</Button>} />
        <TooltipContent>Save changes</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export function Bottom() {
  return (
    <TooltipProvider>
      <Tooltip defaultOpen>
        <TooltipTrigger render={<Button variant="outline">Bottom</Button>} />
        <TooltipContent side="bottom">Appears below</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
