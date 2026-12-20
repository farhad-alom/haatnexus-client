"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Camera, LoaderCircle, RotateCcw, Save, Upload } from "lucide-react"
import { toast } from "sonner"
import { authClient } from "@/lib/auth-client"
import { ErrorMessage } from "@/components/shared/ErrorMessage"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
  getSellerProfile,
  updateSellerProfile,
  uploadSellerProfileImage,
  type SellerProfile as SellerProfileData,
} from "@/lib/seller-dashboard-api"

// image-কে data URL করে upload-এর জন্য প্রস্তুত করা হয়।
function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result)
      } else {
        reject(new Error("Could not read the selected image."))
      }
    }
    reader.onerror = () => reject(new Error("Could not read the selected image."))
    reader.readAsDataURL(file)
  })
}

// seller-এর storefront, business ও contact তথ্য সম্পাদনা করা হয়।
export function SellerProfile() {
  const { refetch: refreshSession } = authClient.useSession()
  const [profile, setProfile] = useState<SellerProfileData | null>(null)
  const [name, setName] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [businessDescription, setBusinessDescription] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [profileImage, setProfileImage] = useState("")
  const [preview, setPreview] = useState("")
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const photoInput = useRef<HTMLInputElement>(null)

  const applyProfile = useCallback((current: SellerProfileData) => {
    setProfile(current)
    setName(current.name)
    setBusinessName(current.businessName || "")
    setBusinessDescription(current.businessDescription || "")
    setEmail(current.email)
    setPhone(current.phone || "")
    setAddress(current.address || "")
    setProfileImage(current.profileImage || "")
    setPreview(current.profileImage || "")
  }, [])

  const loadProfile = useCallback(async () => {
    try {
      setError("")
      applyProfile(await getSellerProfile())
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load your seller profile.",
      )
    }
  }, [applyProfile])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProfile()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadProfile, retry])

  // seller-এর image format ও size যাচাই করে upload করা হয়।
  async function handlePhotoChange(file?: File) {
    if (!file) {
      return
    }
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      toast.error("Choose a JPG or PNG image.")
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Choose an image smaller than 2 MB.")
      return
    }

    setIsUploading(true)
    try {
      const dataUrl = await readImageAsDataUrl(file)
      setPreview(dataUrl)
      setProfileImage(await uploadSellerProfileImage(dataUrl))
      toast.success("Profile photo uploaded.")
    } catch (uploadError) {
      setPreview(profileImage)
      toast.error(
        uploadError instanceof Error ? uploadError.message : "Could not upload photo.",
      )
    } finally {
      setIsUploading(false)
    }
  }

  // profile fields যাচাই করে authenticated user endpoint-এ সংরক্ষণ করা হয়।
  async function handleSave() {
    if (name.trim().length < 2) {
      toast.error("Contact name must have at least two characters.")
      return
    }
    if (businessName.trim().length < 2 || businessName.trim().length > 100) {
      toast.error("Business name must be between 2 and 100 characters.")
      return
    }
    if (businessDescription.trim().length < 10) {
      toast.error("Business description must have at least 10 characters.")
      return
    }

    setIsSaving(true)
    try {
      const updated = await updateSellerProfile({
        name: name.trim(),
        businessName: businessName.trim(),
        businessDescription: businessDescription.trim(),
        phone: phone.trim(),
        address: address.trim(),
        ...(profileImage ? { profileImage } : {}),
      })
      applyProfile(updated)
      toast.success("Seller profile changes saved.")
      try {
        await refreshSession({ query: { disableCookieCache: true } })
      } catch {
        toast.error("Profile saved, but reload the page to refresh your account header.")
      }
    } catch (saveError) {
      toast.error(
        saveError instanceof Error ? saveError.message : "Could not save your profile.",
      )
    } finally {
      setIsSaving(false)
    }
  }

  // পরিবর্তনগুলো server থেকে পাওয়া profile-এ ফিরিয়ে দেওয়া হয়।
  function resetForm() {
    if (profile) {
      applyProfile(profile)
    }
  }

  if (error) {
    return (
      <div className="space-y-6">
        <ErrorMessage
          title="Could not load seller profile"
          message={error}
          onRetry={() => setRetry((value) => value + 1)}
        />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="mx-auto h-[480px] max-w-3xl rounded-xl" />
      </div>
    )
  }

  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "HN"

  return (
    <div className="space-y-6">
      <section className="mx-auto w-full max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Business &amp; Contact Profile</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Update your storefront identity and contact details.
            </p>
          </div>
          <Badge variant="secondary">Verified Seller</Badge>
        </div>

        <Card>
          <CardContent className="space-y-6 p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-4 border-b pb-6">
              <Avatar className="size-16">
                <AvatarImage src={preview || undefined} alt={name} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Storefront &amp; Profile Photo</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Displayed on your listings and seller card. JPG or PNG up to 2 MB.
                </p>
                <Input
                  ref={photoInput}
                  type="file"
                  accept="image/jpeg,image/png"
                  className="hidden"
                  aria-label="Change profile photo"
                  disabled={isUploading}
                  onChange={(event) => {
                    void handlePhotoChange(event.target.files?.[0])
                    event.target.value = ""
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  disabled={isUploading}
                  onClick={() => photoInput.current?.click()}
                >
                  {isUploading ? (
                    <LoaderCircle className="size-4 animate-spin" />
                  ) : (
                    <Upload className="size-4" />
                  )}
                  {isUploading ? "Uploading..." : "Change Photo"}
                </Button>
              </div>
              <Camera className="size-5 text-muted-foreground" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="seller-business-name">Business Name</Label>
              <Input id="seller-business-name" value={businessName} maxLength={100} onChange={(event) => setBusinessName(event.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="seller-business-description">Business Description</Label>
              <Textarea id="seller-business-description" value={businessDescription} maxLength={500} rows={3} onChange={(event) => setBusinessDescription(event.target.value)} />
              <p className="text-right text-xs text-muted-foreground">{businessDescription.length}/500</p>
            </div>

            <div className="grid gap-5 border-t pt-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="seller-contact-name">Contact Name</Label>
                <Input id="seller-contact-name" value={name} onChange={(event) => setName(event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="seller-contact-email">Contact Email</Label>
                <Input id="seller-contact-email" value={email} readOnly disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="seller-phone">Phone Number</Label>
                <Input id="seller-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="seller-address">City / Area</Label>
                <Input id="seller-address" value={address} onChange={(event) => setAddress(event.target.value)} />
              </div>
            </div>

            <div className="flex flex-col-reverse justify-end gap-2 border-t pt-5 sm:flex-row">
              <Button type="button" variant="outline" onClick={resetForm}>
                <RotateCcw className="size-4" />
                Discard
              </Button>
              <Button type="button" disabled={isSaving || isUploading} onClick={() => void handleSave()}>
                {isSaving ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
                Save Changes
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
