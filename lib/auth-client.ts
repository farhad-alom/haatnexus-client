"use client";

import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "./auth";

// ক্লায়েন্ট অথ, কাস্টম ফিল্ড ও JWT টোকেন নেওয়ার জন্য প্লাগইন
export const authClient = createAuthClient({
  plugins: [jwtClient(), inferAdditionalFields<typeof auth>()],
});
