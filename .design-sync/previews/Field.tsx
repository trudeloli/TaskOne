import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

export function Basic() {
  return (
    <Field>
      <FieldLabel htmlFor="preview-email">Email</FieldLabel>
      <Input id="preview-email" type="email" placeholder="m@example.com" />
    </Field>
  )
}

export function WithDescription() {
  return (
    <Field>
      <FieldLabel htmlFor="preview-password">Password</FieldLabel>
      <Input id="preview-password" type="password" />
      <FieldDescription>Must be at least 8 characters.</FieldDescription>
    </Field>
  )
}

export function WithError() {
  return (
    <Field>
      <FieldLabel htmlFor="preview-email-error">Email</FieldLabel>
      <Input
        id="preview-email-error"
        type="email"
        defaultValue="not-an-email"
        aria-invalid
      />
      <FieldError>Invalid email or password</FieldError>
    </Field>
  )
}

export function Group() {
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="preview-group-email">Email</FieldLabel>
        <Input
          id="preview-group-email"
          type="email"
          placeholder="m@example.com"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="preview-group-password">Password</FieldLabel>
        <Input id="preview-group-password" type="password" />
      </Field>
    </FieldGroup>
  )
}
