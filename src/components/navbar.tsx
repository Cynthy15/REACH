"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

type UserRole = "applicant" | "approver" | "admin"

export function Navbar() {
  const pathname = usePathname() || "/"
  const router = useRouter()
  const publicPaths = ["/", "/signin", "/signup"]
  const isPublic = publicPaths.includes(pathname)

  const [storedTin, setStoredTin] = useState<string | null>(null)
  const [authRole, setAuthRole] = useState<UserRole | null>(null)
  const [isAuthLoaded, setIsAuthLoaded] = useState(false)

  const loadAuthState = () => {
    const tin = localStorage.getItem("reach_tin")
    const applicantAuth = localStorage.getItem("applicantAuth")
    const approverAuth = localStorage.getItem("loanApproverAuth")
    const adminAuth = localStorage.getItem("systemAdminAuth")

    setStoredTin(tin)

    if (applicantAuth) {
      setAuthRole("applicant")
    } else if (approverAuth) {
      setAuthRole("approver")
    } else if (adminAuth) {
      setAuthRole("admin")
    } else {
      setAuthRole(null)
    }

    setIsAuthLoaded(true)
  }

  useEffect(() => {
    loadAuthState()
    window.addEventListener("storage", loadAuthState)
    window.addEventListener("reach-auth-change", loadAuthState)

    return () => {
      window.removeEventListener("storage", loadAuthState)
      window.removeEventListener("reach-auth-change", loadAuthState)
    }
  }, [])

  const links = [
    { href: storedTin ? `/dashboard?tin=${storedTin}` : "/dashboard", label: "Dashboard" },
    { href: "/tracker", label: "Application Tracker" },
    { href: "/application-form", label: "Narrative Form" },
    { href: "/loan-purpose", label: "Loan Purpose" },
  ]

  const handleResume = () => {
    if (authRole === "applicant") {
      router.push(storedTin ? `/dashboard?tin=${storedTin}` : "/verify-tin")
    } else if (authRole === "approver") {
      const accessRequests = JSON.parse(localStorage.getItem("accessRequests") || "[]")
      const userData = JSON.parse(localStorage.getItem("loanApproverAuth") || "{}")
      const userRequest = accessRequests.find((req: any) => req.email === userData.email)
      router.push(userRequest && userRequest.status === "granted" ? "/approver/dashboard" : "/approver/request-access")
    } else if (authRole === "admin") {
      router.push("/admin/dashboard")
    }
  }

  const handleSignOut = () => {
    localStorage.removeItem("applicantAuth")
    localStorage.removeItem("loanApproverAuth")
    localStorage.removeItem("systemAdminAuth")
    setAuthRole(null)
    window.dispatchEvent(new Event("reach-auth-change"))
    router.push("/")
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/90 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
        <Link href="/" className="text-2xl font-bold text-brand-blue tracking-tight">
          REACH
        </Link>

        {isPublic ? (
          <div className="flex items-center gap-3">
            {isAuthLoaded && authRole ? (
              <>
                <Button onClick={handleResume} className="bg-brand-blue text-white hover:bg-brand-darkblue">
                  Resume Dashboard
                </Button>
                <Button variant="outline" onClick={handleSignOut} className="text-brand-blue border-brand-blue hover:bg-brand-lightblue/70">
                  Sign Out
                </Button>
              </>
            ) : isAuthLoaded ? (
              <>
                <Link href="/signin">
                  <Button variant="ghost" className="text-brand-blue hover:bg-brand-lightblue/50">
                    Sign In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button className="bg-brand-blue text-white hover:bg-brand-darkblue">
                    Sign Up
                  </Button>
                </Link>
                <Link href="/signin?redirect=/dashboard" className="hidden md:inline-flex">
                  <Button variant="outline" className="text-brand-blue border-brand-blue hover:bg-brand-lightblue/70">
                    Apply
                  </Button>
                </Link>
              </>
            ) : null}
          </div>
        ) : (
          <div className="flex items-center gap-6">
            <nav className="hidden lg:flex items-center gap-5">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors hover:text-brand-blue ${
                    pathname === link.href ? "text-brand-blue" : "text-slate-600"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <Button variant="ghost" onClick={handleSignOut} className="text-slate-700 hover:bg-brand-lightblue/50">
              Sign Out
            </Button>
          </div>
        )}
      </div>
    </header>
  )
}
