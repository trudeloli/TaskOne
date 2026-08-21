"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

import { authClient } from "@/lib/auth-client"
import { getTenantSlug } from "@/lib/tenant"

export function SessionGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const { data: activeOrg, isPending: orgPending } =
    authClient.useActiveOrganization()
  const slug = getTenantSlug()

  const pending = sessionPending || orgPending
  const valid = !!session && !!slug && activeOrg?.slug === slug

  useEffect(() => {
    if (!pending && !valid) {
      router.replace("/auth/login")
    }
  }, [pending, valid, router])

  if (pending || !valid) {
    return null
  }

  return children
}
