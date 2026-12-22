"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { BrandIcon } from "@/components/shared/BrandIcons";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface LoginFormProps {
  googleEnabled: boolean;
}

interface LoginErrors {
  email?: string;
  password?: string;
}

interface AuthUserSummary {
  role?: string;
}

// অনুমোদিত relative callback path-ই login-এর পরে খোলা হয়।
function getSafeLoginCallback(): string | null {
  const callbackURL = new URLSearchParams(window.location.search).get(
    "callbackURL",
  );
  if (callbackURL === "/dashboard/user/become-seller") {
    return callbackURL;
  }
  if (/^\/checkout\/[a-f\d]{24}$/i.test(callbackURL || "")) {
    return callbackURL;
  }
  if (/^\/payment\/(success|cancel)\?orderId=[a-f\d]{24}$/i.test(callbackURL || "")) {
    return callbackURL;
  }
  return null;
}

// লগইন এরর মেসেজকে ইউজার-বান্ধব করার হেল্পার
function getFriendlyLoginError(message?: string, code?: string, status?: number): string {
  const lower = (message || "").toLowerCase();

  if (
    status === 403 ||
    code === "FAILED_TO_CREATE_SESSION" ||
    lower.includes("banned") ||
    lower.includes("session")
  ) {
    return "Your account has been banned. Please contact HaatNexus support.";
  }

  if (
    status === 401 ||
    code === "INVALID_EMAIL_OR_PASSWORD" ||
    lower.includes("invalid") ||
    lower.includes("password") ||
    lower.includes("credential")
  ) {
    return "Invalid email or password. Please check your credentials and try again.";
  }

  return message || "Unable to sign in. Please try again.";
}

// লগইন ফর্ম কম্পোনেন্ট
export function LoginForm({ googleEnabled }: LoginFormProps) {
  const router = useRouter();
  const { refetch: refreshSession } = authClient.useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [errors, setErrors] = useState<LoginErrors>({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // হাতে-কলমে ফর্ম ভ্যালিডেশন
  function validateForm(): boolean {
    const nextErrors: LoginErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address, like name@domain.com.";
    }

    if (password.length < 6) {
      nextErrors.password = "Please enter your password (minimum 6 characters).";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  // ইমেইল ও পাসওয়ার্ড দিয়ে লগইন হ্যান্ডলার
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError("");

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
        rememberMe,
      });

      if (error) {
        const friendly = getFriendlyLoginError(error.message, error.code, error.status);
        setServerError(friendly);
        toast.error(friendly);
        return;
      }

      await refreshSession({ query: { disableCookieCache: true } });
      toast.success("Signed in successfully!");

      // ইউজারের রোল অনুযায়ী ড্যাশবোর্ডে রিডাইরেক্ট
      const user = data?.user as AuthUserSummary | undefined;
      const callbackURL = getSafeLoginCallback();
      if (user?.role === "user" && callbackURL === "/dashboard/user/become-seller") {
        router.push(callbackURL);
      } else if (
        callbackURL &&
        callbackURL !== "/dashboard/user/become-seller" &&
        ["user", "seller", "admin"].includes(user?.role || "")
      ) {
        router.push(callbackURL);
      } else if (user?.role === "admin") {
        router.push("/dashboard/admin");
      } else if (user?.role === "seller") {
        router.push("/dashboard/seller");
      } else if (user?.role === "user") {
        router.push("/dashboard/user");
      } else {
        router.push("/");
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to sign in. Please try again.";
      setServerError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  // Google দিয়ে লগইন হ্যান্ডলার
  async function handleGoogleLogin() {
    setServerError("");
    setIsGoogleLoading(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: getSafeLoginCallback() || "/",
      });

      if (error) {
        const message = error.message || "Google sign-in failed. Please try again.";
        setServerError(message);
        toast.error(message);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Google sign-in failed. Please try again.";
      setServerError(message);
      toast.error(message);
    } finally {
      setIsGoogleLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8 flex flex-col gap-6">
      <header className="flex flex-col gap-1.5">
        <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-card-foreground">
          Welcome back
        </h1>
        <p className="text-sm text-muted-foreground">
          Sign in to browse verified listings, message sellers, and track
          orders.
        </p>
      </header>

      {/* সার্ভার এরর ব্যানার (ভুল পাসওয়ার্ড বা ব্যানড ইউজার) */}
      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-destructive"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold">We couldn&apos;t sign you in</span>
            <p className="text-sm">{serverError}</p>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {/* ইমেইল */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="login-email" className="text-xs font-semibold text-foreground">
            Email address
          </Label>
          <Input
            id="login-email"
            type="email"
            aria-invalid={Boolean(errors.email)}
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            placeholder="nadia.rahman@haatnexus.com"
            className={cn("h-10 bg-card", errors.email && "border-destructive")}
          />
          {errors.email ? (
            <p className="flex items-center gap-1 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{errors.email}</span>
            </p>
          ) : null}
        </div>

        {/* পাসওয়ার্ড */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="login-password" className="text-xs font-semibold text-foreground">
            Password
          </Label>
          <div className="relative flex items-center">
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              aria-invalid={Boolean(errors.password)}
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (errors.password) {
                  setErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder="Enter your password"
              className={cn(
                "h-10 bg-card pr-11",
                errors.password && "border-destructive"
              )}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1.5 size-8 text-muted-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
          </div>
          {errors.password ? (
            <p className="flex items-center gap-1 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{errors.password}</span>
            </p>
          ) : null}
        </div>

        {/* রিমেম্বার মি */}
        <label htmlFor="remember-me" className="inline-flex cursor-pointer items-center gap-2.5 py-1 select-none">
          <Checkbox
            id="remember-me"
            checked={rememberMe}
            onCheckedChange={(checked) => setRememberMe(checked === true)}
          />
          <span className="text-sm text-foreground">Keep me signed in on this device</span>
        </label>

        {/* প্রাইমারি লগইন বাটন */}
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting || isGoogleLoading}
          className="h-11 w-full"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Sign In to HaatNexus</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      {/* Google কনফিগার করা থাকলেই কেবল Google বাটন দেখানো হবে */}
      {googleEnabled ? (
        <>
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleGoogleLogin}
            disabled={isSubmitting || isGoogleLoading}
            className="h-auto min-h-11 w-full whitespace-normal bg-card py-2"
          >
            {isGoogleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <BrandIcon name="google" className="size-[18px]" />
            )}
            <span>{isGoogleLoading ? "Connecting to Google..." : "Continue with Google"}</span>
          </Button>
        </>
      ) : null}

      <p className="text-center text-sm text-muted-foreground">
        New to HaatNexus?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Create a new account
        </Link>
      </p>
    </div>
  );
}
