export function getTenantSlug(): string | null {
  if (typeof window === "undefined") {
    return null
  }

  const host = window.location.host
  const rootDomain = process.env.NEXT_PUBLIC_APP_DOMAIN

  if (!rootDomain || host === rootDomain || !host.endsWith(`.${rootDomain}`)) {
    return null
  }

  return host.slice(0, host.length - rootDomain.length - 1)
}
