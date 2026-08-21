import { CaretRightIcon, ClockIcon } from "@phosphor-icons/react"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"

export function Basic() {
  return (
    <Card className="w-80">
      <CardHeader>
        <CardTitle>Weld inspection</CardTitle>
        <CardDescription>Line 3 — Station 4</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          Verify weld seams against QA checklist before moving to the next
          station.
        </p>
      </CardContent>
    </Card>
  )
}

export function WithAction() {
  return (
    <Card className="w-80">
      <CardHeader>
        <CardTitle>Assembly — Order #4821</CardTitle>
        <CardDescription>Due today, 3:00 PM</CardDescription>
        <CardAction>
          <Button variant="ghost" size="icon-sm" aria-label="Open">
            <CaretRightIcon />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          12 of 18 subtasks complete.
        </p>
      </CardContent>
    </Card>
  )
}

export function WithFooter() {
  return (
    <Card className="w-80">
      <CardHeader>
        <CardTitle>Machine calibration</CardTitle>
        <CardDescription>CNC-04</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <ClockIcon />
          Last run 2 hours ago
        </div>
      </CardContent>
      <CardFooter className="gap-2">
        <Button size="sm" variant="outline">
          Skip
        </Button>
        <Button size="sm">Start</Button>
      </CardFooter>
    </Card>
  )
}

export function Small() {
  return (
    <Card size="sm" className="w-64">
      <CardHeader>
        <CardTitle>Cut list</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">6 items pending</p>
      </CardContent>
    </Card>
  )
}
