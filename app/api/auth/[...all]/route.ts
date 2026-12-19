import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// Next.js route handler দিয়ে BetterAuth সব এন্ডপয়েন্ট পরিচালনা করবে
export const { POST, GET } = toNextJsHandler(auth);
