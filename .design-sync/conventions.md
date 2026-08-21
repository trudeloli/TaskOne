## TaskOne UI — conventions

**Base UI, not Radix.** Interactive components (`DropdownMenu`, `Sheet`, `Tooltip`, `Avatar`) wrap `@base-ui/react` primitives. No global app-level provider is required for menus, dialogs, or avatars to work. **Exception:** `Tooltip` needs a `TooltipProvider` ancestor — wrap any screen using tooltips in one `TooltipProvider` near the root, not per-tooltip.

**State attributes follow Base UI's vocabulary, not Radix's.** Open/active styling reads `data-popup-open:` (menu/dropdown triggers) or `data-open:` (popups themselves) — never `data-[state=open]:`. Anchor-relative sizing uses `w-(--anchor-width)`, not a `--radix-*` custom property.

**Dark mode is a class, not a provider.** Apply `.dark` to an ancestor element to switch themes; there is no `ThemeProvider` context to wrap children in. Every preview in this library renders in light mode by default.

### Styling idiom

Tailwind v4 utility classes on top of CSS custom-property design tokens (defined in the shipped stylesheet, consumed via `bg-*`/`text-*`/`border-*`/`ring-*` utilities that resolve to `var(--color-*)`). Real vocabulary, use these — don't invent parallel ones:

| Purpose | Classes |
|---|---|
| Primary action | `bg-primary text-primary-foreground` |
| Secondary surface | `bg-secondary text-secondary-foreground` |
| Destructive | `bg-destructive/10 text-destructive` (buttons), `text-destructive` (menu items) |
| Muted/quiet text | `text-muted-foreground` |
| Card/popover surface | `bg-card text-card-foreground`, `bg-popover text-popover-foreground` |
| Sidebar surface | `bg-sidebar text-sidebar-foreground`, `bg-sidebar-accent` for hover/active |
| Borders & focus rings | `border-border`, `ring-ring/30` |

**Radius is large by default** — `rounded-4xl` on cards/buttons/menus, `rounded-2xl` on menu items, `rounded-xl` on smaller controls (tooltips, inputs). Don't drop to `rounded-md`/`rounded-lg` defaults from generic Tailwind examples; match the rounder scale already in use.

**Icons**: `@phosphor-icons/react`, imported directly per icon (`import { PlusIcon } from "@phosphor-icons/react"`), sized via the component's own `[&_svg]:size-4`-style rules — don't hardcode icon pixel sizes.

### Where the truth lives

Read `styles.css` (and its `@import`s) before styling anything new — it's the single source of the design tokens and component CSS this bundle ships. Per-component `.prompt.md` files carry the extracted prop contract for that component.

### Composition example

Form fields (matching the product's real login screen):

```tsx
<Field>
  <FieldLabel htmlFor="email">Email</FieldLabel>
  <Input id="email" type="email" placeholder="m@example.com" />
</Field>
```

For an invalid state, add `aria-invalid` to the `Input` and a `FieldError` sibling — the error ring and red text apply automatically, no extra classes needed.

### Product context

TaskOne is a multi-tenant manufacturing task-planning app (jobs/subtasks, shop-floor kiosk views). Sidebar/dashboard chrome should default to task-and-operations vocabulary (as in the `Sidebar` and `Card` preview families) rather than generic SaaS placeholder content.
