"use client";

import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

// ক্লায়েন্ট অথ ও JWT টোকেন নেওয়ার জন্য প্লাগইন
export const authClient = createAuthClient({
  plugins: [jwtClient()],
});
