"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileImage,
  LockKeyhole,
  Loader2,
  ShieldAlert,
  Upload,
} from "lucide-react"
import { toast } from "sonner"
import { authClient } from "@/lib/auth-client"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"

type ApplicationStatus = "pending" | "approved" | "rejected"
type FlowMode = "buyer" | "seller"

interface SellerApplication {
  _id: string
  businessName: string
  businessDescription: string
  nidOrDocument: string
  status: ApplicationStatus
  reviewedAt?: string
  createdAt: string
}

interface SellerSessionUser {
  id: string
  role?: string | null
  sellerStatus?: string | null
  businessName?: string | null
  businessDescription?: string | null
}

interface ApiResponse<T> {
  success: boolean
  message: string
  data?: T
}

interface FormErrors {
  businessName?: string
  businessDescription?: string
  document?: string
}

interface SellerApplicationFlowProps {
  mode: FlowMode
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

// ফাইলকে আপলোডের জন্য base64 data URL-এ রূপান্তর করা হয়।
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result)
        return
      }
      reject(new Error("Could not read the selected document."))
    }
    reader.onerror = () =>
      reject(new Error("Could not read the selected document."))
    reader.readAsDataURL(file)
  })
}

// JWT টোকেন দিয়ে Express API-তে পাঠানোর জন্য সেশন নেওয়া হয়।
async function getApiToken(): Promise<string> {
  const { data, error } = await authClient.token()
  if (error || !data?.token) {
    throw new Error(error?.message || "Could not verify your session.")
  }
  return data.token
}

// API থেকে পাওয়া JSON উত্তর যাচাই করে ত্রুটি জানানো হয়।
async function readApiResponse<T>(response: Response): Promise<ApiResponse<T>> {
  let result: unknown
  try {
    result = await response.json()
  } catch {
    throw new Error("The server returned an invalid response.")
  }

  if (
    typeof result !== "object" ||
    result === null ||
    !("success" in result) ||
    typeof result.success !== "boolean" ||
    !("message" in result) ||
    typeof result.message !== "string"
  ) {
    throw new Error("The server returned an invalid response.")
  }

  const apiResult = result as ApiResponse<T>
  if (!response.ok || !apiResult.success) {
    throw new Error(apiResult.message || "The request could not be completed.")
  }

  return apiResult
}

// তারিখটি পড়ার উপযোগী ফরম্যাটে দেখানো হয়।
function formatDate(value: string | undefined): string {
  if (!value) {
    return "Not available"
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return "Not available"
  }
  return new Intl.DateTimeFormat("en-BD", { dateStyle: "medium" }).format(date)
}

// আবেদন অবস্থা অনুযায়ী রঙ ও আইকন নির্বাচন করা হয়।
function getStatusDetails(status: ApplicationStatus) {
  if (status === "approved") {
    return {
      title: "You’re Approved to Sell",
      description:
        "Your seller verification is complete. You can now access your seller dashboard.",
      badge: "Approved",
      badgeClassName:
        "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
      icon: CheckCircle2,
      iconClassName:
        "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
    }
  }
  if (status === "rejected") {
    return {
      title: "Application Needs Attention",
      description:
        "Your document could not be verified. Upload an updated document and resubmit your application.",
      badge: "Rejected",
      badgeClassName: "bg-destructive/10 text-destructive",
      icon: ShieldAlert,
      iconClassName: "bg-destructive/10 text-destructive",
    }
  }
  return {
    title: "Application Under Review",
    description:
      "Our team is reviewing your business details and verification document.",
    badge: "Pending",
    badgeClassName: "bg-secondary text-secondary-foreground",
    icon: Clock3,
    iconClassName: "bg-secondary text-secondary-foreground",
  }
}

// আবেদন আছে এমন ব্যবহারকারীর অবস্থা ও জমা দেওয়া তথ্য দেখানো হয়।
function ApplicationStatusCard({
  application,
  onReapply,
}: {
  application: SellerApplication
  onReapply: () => void
}) {
  const details = getStatusDetails(application.status)
  const StatusIcon = details.icon

  return (
    <Card className="rounded-xl border border-border shadow-none">
      <CardHeader className="gap-4 sm:flex-row sm:items-start">
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-full ${details.iconClassName}`}
        >
          <StatusIcon className="size-5" />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>{details.title}</CardTitle>
            <Badge className={details.badgeClassName}>{details.badge}</Badge>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {details.description}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
          <p>Submitted {formatDate(application.createdAt)}</p>
          {application.status === "approved" && application.reviewedAt ? (
            <p>Approved {formatDate(application.reviewedAt)}</p>
          ) : null}
        </div>
        <div className="grid gap-4 rounded-lg border border-border bg-muted/40 p-5 sm:grid-cols-2">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground">
              Business Name
            </p>
            <p className="font-medium break-words text-foreground">
              {application.businessName}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground">
              Business Description
            </p>
            <p className="text-sm break-words text-foreground">
              {application.businessDescription}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground sm:col-span-2">
            <FileImage className="size-4 text-primary" />
            Verification document submitted for review
          </div>
        </div>
        {application.status === "approved" ? (
          <Link
            href="/dashboard/seller"
            className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 sm:w-auto"
          >
            Open Seller Dashboard <ArrowRight className="size-4" />
          </Link>
        ) : null}
        {application.status === "rejected" ? (
          <Button
            type="button"
            onClick={onReapply}
            className="h-11 w-full px-5 sm:w-auto"
          >
            Update &amp; Reapply
          </Button>
        ) : null}
      </CardContent>
    </Card>
  )
}

// নতুন আবেদন বা প্রত্যাখ্যাত আবেদনের পুনরায় জমা ফর্ম দেখানো হয়।
function ApplicationForm({
  mode,
  initialBusinessName,
  initialBusinessDescription,
  onSubmitted,
}: {
  mode: FlowMode
  initialBusinessName: string
  initialBusinessDescription: string
  onSubmitted: (application: SellerApplication) => void
}) {
  const [businessName, setBusinessName] = useState(initialBusinessName)
  const [businessDescription, setBusinessDescription] = useState(
    initialBusinessDescription
  )
  const [documentUrl, setDocumentUrl] = useState("")
  const [documentPreview, setDocumentPreview] = useState("")
  const [documentName, setDocumentName] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [requestError, setRequestError] = useState("")

  // ফর্মের প্রয়োজনীয় তথ্য হাতে যাচাই করা হয়।
  function validateForm(documentValue = documentUrl): boolean {
    const nextErrors: FormErrors = {}
    if (businessName.trim().length < 3) {
      nextErrors.businessName = "Business name must be at least 3 characters."
    }
    if (businessName.trim().length > 100) {
      nextErrors.businessName = "Business name must be 100 characters or fewer."
    }
    if (businessDescription.trim().length < 20) {
      nextErrors.businessDescription =
        "Business description must be at least 20 characters."
    }
    if (businessDescription.trim().length > 300) {
      nextErrors.businessDescription =
        "Business description must be 300 characters or fewer."
    }
    if (!documentValue) {
      nextErrors.document = "Upload a JPG or PNG document before submitting."
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  // আবেদন API-তে verified user ও uploaded document পাঠানো হয়।
  async function submitApplication(documentValue: string): Promise<void> {
    if (!validateForm(documentValue)) {
      return
    }

    setIsSubmitting(true)
    setRequestError("")
    try {
      const token = await getApiToken()
      const response = await fetch(`${API_BASE_URL}/api/seller-applications`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          nidOrDocument: documentValue,
        }),
      })
      const result = await readApiResponse<SellerApplication>(response)
      if (!result.data) {
        throw new Error("The application was submitted without a response.")
      }
      onSubmitted(result.data)
      toast.success("Seller application submitted for review.")
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not submit your seller application."
      toast.error(message)
      setRequestError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  // নির্বাচিত NID ফাইলের ধরন ও আকার যাচাই করে আপলোড করা হয়।
  async function handleDocumentChange(
    event: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) {
      return
    }

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setErrors((previous) => ({
        ...previous,
        document: "Choose a JPG or PNG image.",
      }))
      toast.error("Unsupported document format. Use JPG or PNG.")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((previous) => ({
        ...previous,
        document: "Document image must be under 5 MB.",
      }))
      toast.error("Document image must be under 5 MB.")
      return
    }

    setDocumentUrl("")
    setDocumentName(file.name)
    setErrors((previous) => ({ ...previous, document: undefined }))
    setIsUploading(true)
    try {
      const base64Image = await fileToBase64(file)
      setDocumentPreview(base64Image)
      const response = await fetch(`${API_BASE_URL}/api/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64Image }),
      })
      const result = await readApiResponse<{ url?: string }>(response)
      if (!result.data?.url) {
        throw new Error("The uploaded document URL was missing.")
      }

      setDocumentUrl(result.data.url)
      toast.success("Verification document uploaded.")

      // Sell হিসেবে নিবন্ধিত হলে নিবন্ধনের তথ্য দিয়ে আবেদন সম্পন্ন হয়।
      if (
        mode === "seller" &&
        businessName.trim().length >= 3 &&
        businessDescription.trim().length >= 20
      ) {
        await submitApplication(result.data.url)
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not upload the verification document."
      setDocumentUrl("")
      setDocumentPreview("")
      setErrors((previous) => ({ ...previous, document: message }))
      toast.error(message)
    } finally {
      setIsUploading(false)
    }
  }

  // ক্রেতার আবেদন বা অসম্পূর্ণ seller-এর আবেদন জমা দেওয়া হয়।
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!validateForm()) {
      toast.error("Please fix the highlighted fields before submitting.")
      return
    }
    await submitApplication(documentUrl)
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(240px,0.9fr)]">
      <Card className="gap-4 rounded-xl border border-border shadow-none [--card-spacing:--spacing(6)] md:gap-6 md:[--card-spacing:--spacing(8)]">
        <CardHeader>
          <CardTitle className="text-xl">Seller Application Form</CardTitle>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Share your storefront details and upload a clear photo of your
            National ID or trade document for verification.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {requestError ? (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertTitle>Application could not be submitted</AlertTitle>
                <AlertDescription>{requestError}</AlertDescription>
              </Alert>
            ) : null}
            <div className="space-y-2">
              <label
                htmlFor="seller-business-name"
                className="text-sm font-medium"
              >
                Business Name
              </label>
              <Input
                id="seller-business-name"
                value={businessName}
                maxLength={100}
                aria-invalid={Boolean(errors.businessName)}
                onChange={(event) => {
                  setBusinessName(event.target.value)
                  setErrors((previous) => ({
                    ...previous,
                    businessName: undefined,
                  }))
                }}
                placeholder="Your business or storefront name"
              />
              {errors.businessName ? (
                <p className="text-xs text-destructive">
                  {errors.businessName}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="seller-business-description"
                className="text-sm font-medium"
              >
                Business Description
              </label>
              <Textarea
                id="seller-business-description"
                value={businessDescription}
                rows={4}
                maxLength={300}
                aria-invalid={Boolean(errors.businessDescription)}
                onChange={(event) => {
                  setBusinessDescription(event.target.value)
                  setErrors((previous) => ({
                    ...previous,
                    businessDescription: undefined,
                  }))
                }}
                placeholder="Describe the goods you plan to sell and your storefront."
              />
              <div className="flex justify-between gap-3 text-xs text-muted-foreground">
                <span>
                  20–300 characters. Shown on your seller profile after
                  approval.
                </span>
                <span className="shrink-0">
                  {businessDescription.length}/300
                </span>
              </div>
              {errors.businessDescription ? (
                <p className="text-xs text-destructive">
                  {errors.businessDescription}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <label htmlFor="seller-document" className="text-sm font-medium">
                NID or Verification Document Image
              </label>
              <div className="rounded-xl border border-dashed border-border bg-muted/40 p-5">
                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-card">
                      {documentPreview ? (
                        <div
                          role="img"
                          aria-label="Selected verification document preview"
                          className="size-full bg-cover bg-center"
                          style={{
                            backgroundImage: `url("${documentPreview}")`,
                          }}
                        />
                      ) : (
                        <FileImage className="size-6 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {documentName || "No document selected"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        JPG or PNG, up to 5 MB. Make all corners readable.
                      </p>
                    </div>
                  </div>
                  <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-input bg-card px-3 py-2 text-sm font-medium hover:bg-muted">
                    {isUploading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Upload className="size-4" />
                    )}
                    {isUploading ? "Uploading..." : "Choose File"}
                    <input
                      id="seller-document"
                      type="file"
                      accept="image/jpeg,image/png"
                      className="sr-only"
                      disabled={isUploading || isSubmitting}
                      onChange={(event) => void handleDocumentChange(event)}
                    />
                  </label>
                </div>
              </div>
              {errors.document ? (
                <p className="text-xs text-destructive">{errors.document}</p>
              ) : null}
            </div>

            <Alert className="border-primary/20 bg-primary/5">
              <LockKeyhole className="size-4 text-primary" />
              <AlertTitle>Document use</AlertTitle>
              <AlertDescription>
                Your document is collected for seller verification and is not
                displayed on public listings.
              </AlertDescription>
            </Alert>

            <Button
              type="submit"
              disabled={isUploading || isSubmitting}
              className="mt-8 h-11 w-full px-5 sm:ml-auto sm:w-auto"
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              {isSubmitting ? "Submitting..." : "Submit Application"}
              {!isSubmitting ? <ArrowRight className="size-4" /> : null}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-xl border border-border shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Before you submit</CardTitle>
          <p className="text-sm text-muted-foreground">
            Clear details help our team review your application.
          </p>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-start gap-3 py-1">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>Use a business name with at least 3 characters.</p>
          </div>
          <div className="flex items-start gap-3 py-1">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>Describe your storefront in 20–300 characters.</p>
          </div>
          <div className="flex items-start gap-3 py-1">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>Upload a JPG or PNG document under 5 MB.</p>
          </div>
          {mode === "seller" ? (
            <p className="rounded-lg bg-secondary/60 p-3 text-xs leading-relaxed text-secondary-foreground">
              Your registration details are prefilled. Uploading the document
              submits your application automatically when those details are
              valid.
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}

// সর্বশেষ আবেদনের অবস্থা আনা ও প্রয়োজনে seller route-এ পাঠানো হয়।
export function SellerApplicationFlow({ mode }: SellerApplicationFlowProps) {
  const router = useRouter()
  const {
    data: session,
    isPending: sessionPending,
    refetch,
  } = authClient.useSession()
  const user = session?.user as SellerSessionUser | undefined
  const [application, setApplication] = useState<SellerApplication | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [showForm, setShowForm] = useState(false)
  const [formKey, setFormKey] = useState(0)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const redirectStarted = useRef(false)

  // ব্যবহারকারীর সর্বশেষ আবেদন authenticated API দিয়ে আনা হয়।
  useEffect(() => {
    let cancelled = false

    async function loadApplication() {
      if (sessionPending) {
        return
      }
      if (!user?.id) {
        setLoadError("Sign in again to view your seller application.")
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setLoadError("")
      try {
        const token = await getApiToken()
        const response = await fetch(
          `${API_BASE_URL}/api/seller-applications/me`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        const result = await readApiResponse<SellerApplication | null>(response)
        if (cancelled) {
          return
        }

        const latestApplication = result.data || null
        setApplication(latestApplication)
        if (latestApplication) {
          setShowForm(false)
        } else {
          setShowForm(true)
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not load your seller application."
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadApplication()
    return () => {
      cancelled = true
    }
  }, [loadAttempt, sessionPending, user?.id])

  // অনুমোদন পাওয়া application এলে fresh session নিয়ে seller dashboard-এ পাঠানো হয়।
  useEffect(() => {
    if (application?.status !== "approved" || redirectStarted.current) {
      return
    }

    let cancelled = false
    redirectStarted.current = true
    async function openSellerDashboard() {
      try {
        await refetch({ query: { disableCookieCache: true } })
        if (!cancelled) {
          router.replace("/dashboard/seller")
          router.refresh()
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Application approved. Refresh your session to continue."
          )
        }
      }
    }
    void openSellerDashboard()
    return () => {
      cancelled = true
    }
  }, [application?.status, refetch, router])

  // নতুন আবেদন সফল হলে status view-এ যাওয়া হয়।
  function handleSubmitted(nextApplication: SellerApplication) {
    setApplication(nextApplication)
    setShowForm(false)
    setLoadError("")
  }

  // প্রত্যাখ্যাত আবেদনের জন্য নতুন document দিয়ে পুনরায় আবেদন শুরু হয়।
  function handleReapply() {
    setFormKey((previous) => previous + 1)
    setShowForm(true)
  }

  // ব্যর্থ status request আবার চালানোর সুযোগ দেওয়া হয়।
  function retryLoad() {
    setLoadAttempt((previous) => previous + 1)
  }

  if (mode === "buyer") {
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          title="Become a Seller"
          description="Share your storefront details and complete seller verification."
        />
        {loadError ? (
          <div className="space-y-3">
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertTitle>Could not load your application</AlertTitle>
              <AlertDescription>{loadError}</AlertDescription>
            </Alert>
            <Button type="button" variant="outline" onClick={retryLoad}>
              Try again
            </Button>
          </div>
        ) : null}
        {isLoading || sessionPending ? (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(240px,0.9fr)]">
            <Skeleton className="h-[540px] rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        ) : loadError ? null : application && !showForm ? (
          <ApplicationStatusCard
            application={application}
            onReapply={handleReapply}
          />
        ) : (
          <ApplicationForm
            key={formKey}
            mode="buyer"
            initialBusinessName={application?.businessName || ""}
            initialBusinessDescription={application?.businessDescription || ""}
            onSubmitted={handleSubmitted}
          />
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={
          application
            ? "Seller Application Status"
            : "Complete Seller Verification"
        }
        description={
          application
            ? "Check the latest update on your seller application."
            : "Your seller registration is saved. Add a verification document to submit your application."
        }
      />
      {loadError ? (
        <div className="space-y-3">
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertTitle>Seller application update</AlertTitle>
            <AlertDescription>{loadError}</AlertDescription>
          </Alert>
          <Button type="button" variant="outline" onClick={retryLoad}>
            Try again
          </Button>
        </div>
      ) : null}
      {isLoading || sessionPending ? (
        <Skeleton className="h-72 rounded-xl" />
      ) : loadError ? null : application && !showForm ? (
        <ApplicationStatusCard
          application={application}
          onReapply={handleReapply}
        />
      ) : (
        <ApplicationForm
          key={formKey}
          mode="seller"
          initialBusinessName={
            application?.businessName || user?.businessName || ""
          }
          initialBusinessDescription={
            application?.businessDescription || user?.businessDescription || ""
          }
          onSubmitted={handleSubmitted}
        />
      )}
    </div>
  )
}
