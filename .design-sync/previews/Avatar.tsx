import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@workspace/ui/components/avatar"

const PHOTO =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Crect width='64' height='64' fill='%23a3a3a3'/%3E%3Ccircle cx='32' cy='24' r='12' fill='%23e5e5e5'/%3E%3Ccircle cx='32' cy='64' r='24' fill='%23e5e5e5'/%3E%3C/svg%3E"

export function Sizes() {
  return (
    <div className="flex items-center gap-4">
      <Avatar size="sm">
        <AvatarImage src={PHOTO} alt="User" />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
      <Avatar size="default">
        <AvatarImage src={PHOTO} alt="User" />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarImage src={PHOTO} alt="User" />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
    </div>
  )
}

export function FallbackInitials() {
  return (
    <div className="flex items-center gap-4">
      <Avatar>
        <AvatarFallback>OT</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>MK</AvatarFallback>
      </Avatar>
    </div>
  )
}

export function WithBadge() {
  return (
    <Avatar size="lg">
      <AvatarImage src={PHOTO} alt="User" />
      <AvatarFallback>JD</AvatarFallback>
      <AvatarBadge />
    </Avatar>
  )
}

export function Group() {
  return (
    <AvatarGroup>
      <Avatar>
        <AvatarImage src={PHOTO} alt="User" />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>OT</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>MK</AvatarFallback>
      </Avatar>
      <AvatarGroupCount>+5</AvatarGroupCount>
    </AvatarGroup>
  )
}
