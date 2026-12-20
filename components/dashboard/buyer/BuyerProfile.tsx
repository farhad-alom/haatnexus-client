"use client"

import { useCallback, useEffect, useState } from "react"
import { Camera, Loader2, RotateCcw, Save } from "lucide-react"
import { toast } from "sonner"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
  getBuyerProfile,
  updateBuyerProfile,
  uploadBuyerProfileImage,
  type BuyerProfile as BuyerProfileData,
} from "@/lib/buyer-dashboard-api"

// ছবিকে base64 করে ImgBB API-তে পাঠানোর জন্য প্রস্তুত করা হয়।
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

// buyer profile আনা, সম্পাদনা ও সংরক্ষণ করা হয়।
export function BuyerProfile() {
  const [profile, setProfile] = useState<BuyerProfileData | null>(null)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [profileImage, setProfileImage] = useState("")
  const [preview, setPreview] = useState("")
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const loadProfile = useCallback(async () => {
    try {
      const current = await getBuyerProfile()
      setError("")
      setProfile(current)
      setName(current.name)
      setPhone(current.phone || "")
      setAddress(current.address || "")
      setProfileImage(current.profileImage || "")
      setPreview(current.profileImage || "")
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load profile.")
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProfile()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadProfile, retry])

  async function handlePhotoChange(file?: File) {
    if (!file) return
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
      setProfileImage(await uploadBuyerProfileImage(dataUrl))
      toast.success("Profile photo uploaded.")
    } catch (uploadError) {
      setPreview(profileImage)
      toast.error(uploadError instanceof Error ? uploadError.message : "Could not upload photo.")
    } finally {
      setIsUploading(false)
    }
  }

  async function handleSave() {
    if (name.trim().length < 2) {
      toast.error("Name must have at least two characters.")
      return
    }
    setIsSaving(true)
    try {
      const updated = await updateBuyerProfile({
        name: name.trim(),
        profileImage,
        phone: phone.trim(),
        address: address.trim(),
      })
      setProfile(updated)
      toast.success("Profile changes saved.")
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "Could not save your profile.")
    } finally {
      setIsSaving(false)
    }
  }

  function resetForm() {
    if (!profile) return
    setName(profile.name)
    setPhone(profile.phone || "")
    setAddress(profile.address || "")
    setProfileImage(profile.profileImage || "")
    setPreview(profile.profileImage || "")
  }

  if (error) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader title="Personal Details" description="Keep your contact details and default delivery address up to date for faster checkout." />
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5">
          <p className="font-semibold text-destructive">Could not load profile</p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          <Button className="mt-4" variant="outline" onClick={() => setRetry((value) => value + 1)}>Try again</Button>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-14 w-full max-w-xl" />
        <Skeleton className="h-[420px] rounded-xl" />
      </div>
    )
  }

  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "HN"

  return (
    <div className="space-y-6">
      <DashboardPageHeader title="Personal Details" description="Keep your contact details and default delivery address up to date for faster checkout." />
      <Card className="mx-auto max-w-3xl">
        <CardContent className="space-y-6 p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-4 border-b pb-6">
            <Avatar className="size-16">
              <AvatarImage src={preview || undefined} alt={name} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Profile Photo</p>
              <p className="mt-1 text-sm text-muted-foreground">JPG or PNG, up to 2 MB. Shown on reviews and order inquiries.</p>
              <Label htmlFor="buyer-photo" className="sr-only">Upload profile photo</Label>
              <Input
                id="buyer-photo"
                type="file"
                accept="image/jpeg,image/png"
                className="mt-3 max-w-xs cursor-pointer"
                disabled={isUploading}
                onChange={(event) => {
                  void handlePhotoChange(event.target.files?.[0])
                  event.target.value = ""
                }}
              />
              {isUploading ? <p className="mt-2 inline-flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="size-3 animate-spin" /> Uploading photo...</p> : null}
            </div>
            <Camera className="size-5 text-muted-foreground" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="buyer-name">Full Name</Label>
              <Input id="buyer-name" value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="buyer-email">Email Address</Label>
              <Input id="buyer-email" value={profile.email} readOnly disabled />
              <p className="text-xs text-muted-foreground">Verified account email</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="buyer-phone">Phone Number</Label>
              <Input id="buyer-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+1 555 010 1234" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="buyer-address">Street Address and City / District</Label>
              <Textarea id="buyer-address" value={address} onChange={(event) => setAddress(event.target.value)} rows={3} placeholder="Enter your delivery address" />
            </div>
          </div>
          <div className="flex flex-col-reverse justify-end gap-2 border-t pt-5 sm:flex-row">
            <Button type="button" variant="outline" onClick={resetForm}>
              <RotateCcw className="size-4" /> Reset
            </Button>
            <Button type="button" disabled={isSaving || isUploading} onClick={() => void handleSave()}>
              {isSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
