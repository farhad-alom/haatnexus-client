"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Loader2,
  ShoppingBag,
  Store,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type AccountIntent = "buy" | "sell";

interface RegisterErrors {
  profileImage?: string;
  name?: string;
  email?: string;
  password?: string;
  businessName?: string;
  businessDescription?: string;
  terms?: string;
}

interface UploadApiResponse {
  success: boolean;
  message: string;
  data?: {
    url?: string;
  };
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// ফাইলকে base64 data URL-এ রূপান্তর করার হেল্পার
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }
      reject(new Error("Could not read image file"));
    };
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.readAsDataURL(file);
  });
}

// রেজিস্ট্রেশন ফর্ম কম্পোনেন্ট
export function RegisterForm() {
  const router = useRouter();
  const { refetch: refreshSession } = authClient.useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [intent, setIntent] = useState<AccountIntent>("buy");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [avatarPreview, setAvatarPreview] = useState("");
  const [profileImageUrl, setProfileImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errors, setErrors] = useState<RegisterErrors>({});
  const [serverError, setServerError] = useState("");

  // পাসওয়ার্ডের রিয়েল-টাইম শর্ত চেক
  const hasMinLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);

  // ছবি সিলেক্ট করলে base64 করে সার্ভারে আপলোড করা
  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    // ছবির ফরম্যাট ও সাইজ যাচাই
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        profileImage: "Please choose a JPG, PNG, or WebP image.",
      }));
      toast.error("Unsupported image format. Use JPG, PNG, or WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        profileImage: "Image size must be under 5 MB.",
      }));
      toast.error("Image size must be under 5 MB.");
      return;
    }

    setErrors((prev) => ({ ...prev, profileImage: undefined }));
    setIsUploading(true);

    try {
      const base64DataUrl = await fileToBase64(file);
      setAvatarPreview(base64DataUrl);

      const response = await fetch(`${API_BASE_URL}/api/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64DataUrl }),
      });

      const result = (await response.json()) as UploadApiResponse;
      if (!response.ok || !result.success || !result.data?.url) {
        throw new Error(result.message || "Failed to upload profile photo");
      }

      setProfileImageUrl(result.data.url);
      toast.success("Profile photo uploaded.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not upload profile photo.";
      setProfileImageUrl("");
      setErrors((prev) => ({ ...prev, profileImage: message }));
      toast.error(message);
    } finally {
      setIsUploading(false);
    }
  }

  // হাতে-কলমে ফর্ম ভ্যালিডেশন
  function validateForm(): boolean {
    const nextErrors: RegisterErrors = {};

    if (!profileImageUrl) {
      nextErrors.profileImage = "Please upload a profile photo.";
    }

    if (name.trim().length < 2) {
      nextErrors.name = "Please enter your full name (at least 2 characters).";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!hasMinLength || !hasUppercase || !hasLowercase) {
      nextErrors.password =
        "Password must be at least 6 characters with 1 uppercase and 1 lowercase letter.";
    }

    if (intent === "sell") {
      if (businessName.trim().length < 2) {
        nextErrors.businessName = "Please enter your business name.";
      }
      if (businessDescription.trim().length < 10) {
        nextErrors.businessDescription =
          "Please describe your business in at least 10 characters.";
      }
    }

    if (!acceptedTerms) {
      nextErrors.terms = "Please accept the Terms & Conditions to continue.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  // অ্যাকাউন্ট তৈরি সাবমিট হ্যান্ডলার
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");

    if (isUploading) {
      toast.error("Please wait for your profile photo to finish uploading.");
      return;
    }

    if (!validateForm()) {
      toast.error("Please fix the highlighted fields before continuing.");
      return;
    }

    setIsSubmitting(true);

    try {
      const wantsToSell = intent === "sell";

      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: profileImageUrl,
        wantsToSell,
        businessName: wantsToSell ? businessName.trim() : undefined,
        businessDescription: wantsToSell ? businessDescription.trim() : undefined,
      });

      if (error) {
        const message =
          error.message || "Could not create your account. Please try again.";
        setServerError(message);
        toast.error(message);
        return;
      }

      await refreshSession({ query: { disableCookieCache: true } });
      toast.success(
        wantsToSell
          ? "Account created! Your seller profile is pending admin review."
          : "Welcome to HaatNexus! Your account is ready."
      );

      // রোল অনুযায়ী ড্যাশবোর্ডে রিডাইরেক্ট
      if (wantsToSell) {
        router.push("/dashboard/seller");
      } else {
        router.push("/dashboard/user");
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while creating your account.";
      setServerError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8 flex flex-col gap-6">
      <header className="flex flex-col gap-1.5">
        <h2 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-card-foreground">
          Create your account
        </h2>
        <p className="text-sm text-muted-foreground">
          Tell us a bit about yourself and how you plan to use HaatNexus.
        </p>
      </header>

      {/* সার্ভার এরর ব্যানার */}
      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-destructive"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold">Registration failed</span>
            <p className="text-sm">{serverError}</p>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {/* প্রোফাইল ছবি আপলোড */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-4 rounded-xl border border-border bg-muted/40 p-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-card">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Profile photo preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-7 w-7 text-muted-foreground" />
              )}
            </div>

            <div className="flex flex-1 flex-col gap-1">
              <span className="text-xs font-semibold text-foreground">
                Profile photo
              </span>
              <span className="text-xs text-muted-foreground">
                JPG, PNG, or WebP up to 5 MB. Helps neighbors recognize you.
              </span>
              <div className="pt-1">
                <label
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 rounded-lg border border-input bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted",
                    isUploading && "pointer-events-none opacity-60"
                  )}
                >
                  {isUploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                  <span>{isUploading ? "Uploading..." : "Upload photo"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageChange}
                    disabled={isUploading || isSubmitting}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </div>
          {errors.profileImage ? (
            <p className="flex items-center gap-1.5 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{errors.profileImage}</span>
            </p>
          ) : null}
        </div>

        {/* নাম ও ইমেইল */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-name" className="text-xs font-semibold text-foreground">
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              placeholder="Tariq Hasan"
              className={cn(
                "w-full rounded-lg border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary",
                errors.name ? "border-destructive" : "border-input"
              )}
            />
            {errors.name ? (
              <p className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.name}</span>
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-email" className="text-xs font-semibold text-foreground">
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              placeholder="tariq@hasancrafts.com"
              className={cn(
                "w-full rounded-lg border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary",
                errors.email ? "border-destructive" : "border-input"
              )}
            />
            {errors.email ? (
              <p className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.email}</span>
              </p>
            ) : null}
          </div>
        </div>

        {/* পাসওয়ার্ড ও রিয়েল-টাইম শর্ত */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="reg-password" className="text-xs font-semibold text-foreground">
            Password
          </label>
          <div className="relative flex items-center">
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (errors.password) {
                  setErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder="Create a strong password"
              className={cn(
                "w-full rounded-lg border bg-card py-2.5 pr-11 pl-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary",
                errors.password ? "border-destructive" : "border-input"
              )}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <ul className="grid grid-cols-1 gap-1.5 pt-1 text-xs text-muted-foreground sm:grid-cols-3">
            <li className="flex items-center gap-1.5">
              {hasMinLength ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Circle className="h-3.5 w-3.5 text-muted-foreground/60" />
              )}
              <span>6+ characters</span>
            </li>
            <li className="flex items-center gap-1.5">
              {hasUppercase ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Circle className="h-3.5 w-3.5 text-muted-foreground/60" />
              )}
              <span>1 uppercase letter</span>
            </li>
            <li className="flex items-center gap-1.5">
              {hasLowercase ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Circle className="h-3.5 w-3.5 text-muted-foreground/60" />
              )}
              <span>1 lowercase letter</span>
            </li>
          </ul>

          {errors.password ? (
            <p className="flex items-center gap-1 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{errors.password}</span>
            </p>
          ) : null}
        </div>

        {/* অ্যাকাউন্ট রোল পছন্দ (ক্রেতা নাকি বিক্রেতা) */}
        <fieldset className="flex flex-col gap-2">
          <legend className="text-xs font-semibold text-foreground">
            How will you use HaatNexus?
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                intent === "buy"
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:bg-muted/40"
              )}
            >
              <input
                type="radio"
                name="intent"
                value="buy"
                checked={intent === "buy"}
                onChange={() => {
                  setIntent("buy");
                  setErrors((prev) => ({
                    ...prev,
                    businessName: undefined,
                    businessDescription: undefined,
                  }));
                }}
                className="mt-1 accent-primary"
              />
              <div className="flex flex-col gap-0.5">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <ShoppingBag className="h-4 w-4 text-primary" />
                  <span>I want to Buy</span>
                </span>
                <span className="text-xs text-muted-foreground">
                  Browse &amp; purchase verified local goods
                </span>
              </div>
            </label>

            <label
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                intent === "sell"
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:bg-muted/40"
              )}
            >
              <input
                type="radio"
                name="intent"
                value="sell"
                checked={intent === "sell"}
                onChange={() => setIntent("sell")}
                className="mt-1 accent-primary"
              />
              <div className="flex flex-col gap-0.5">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <Store className="h-4 w-4 text-primary" />
                  <span>I want to Sell</span>
                </span>
                <span className="text-xs text-muted-foreground">
                  List items after quick seller verification
                </span>
              </div>
            </label>
          </div>
        </fieldset>

        {/* বিক্রেতা হলে ব্যবসার তথ্য */}
        {intent === "sell" ? (
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">
                Seller Storefront Details
              </span>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">
                Reviewed by Admin
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-biz-name"
                className="text-xs font-semibold text-foreground"
              >
                Business Name
              </label>
              <input
                id="reg-biz-name"
                type="text"
                value={businessName}
                onChange={(event) => {
                  setBusinessName(event.target.value);
                  if (errors.businessName) {
                    setErrors((prev) => ({ ...prev, businessName: undefined }));
                  }
                }}
                placeholder="e.g. Hasan Vintage Cameras & Goods"
                className={cn(
                  "w-full rounded-lg border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary",
                  errors.businessName ? "border-destructive" : "border-input"
                )}
              />
              {errors.businessName ? (
                <p className="flex items-center gap-1 text-xs text-destructive">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.businessName}</span>
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-biz-desc"
                className="text-xs font-semibold text-foreground"
              >
                Business Description
              </label>
              <textarea
                id="reg-biz-desc"
                rows={2}
                value={businessDescription}
                onChange={(event) => {
                  setBusinessDescription(event.target.value);
                  if (errors.businessDescription) {
                    setErrors((prev) => ({
                      ...prev,
                      businessDescription: undefined,
                    }));
                  }
                }}
                placeholder="Briefly describe what you plan to sell and your item condition standards..."
                className={cn(
                  "w-full rounded-lg border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary",
                  errors.businessDescription ? "border-destructive" : "border-input"
                )}
              />
              {errors.businessDescription ? (
                <p className="flex items-center gap-1 text-xs text-destructive">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.businessDescription}</span>
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* শর্তাবলি সম্মতি */}
        <div className="flex flex-col gap-1">
          <label className="inline-flex cursor-pointer items-start gap-2.5 select-none">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) => {
                setAcceptedTerms(event.target.checked);
                if (errors.terms) {
                  setErrors((prev) => ({ ...prev, terms: undefined }));
                }
              }}
              className="mt-1 h-4 w-4 rounded border-input accent-primary"
            />
            <span className="text-sm text-muted-foreground">
              I agree to the{" "}
              <Link href="/terms" className="font-semibold text-primary hover:underline">
                HaatNexus Terms &amp; Conditions
              </Link>{" "}
              and community safety guidelines.
            </span>
          </label>
          {errors.terms ? (
            <p className="flex items-center gap-1 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{errors.terms}</span>
            </p>
          ) : null}
        </div>

        {/* সাবমিট বাটন */}
        <button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
