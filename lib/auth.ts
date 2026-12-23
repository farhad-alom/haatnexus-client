import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { MongoClient, ObjectId } from "mongodb";

interface StoredUser {
  _id: ObjectId;
  isBanned?: boolean;
}

const mongoUri = process.env.MONGODB_URI;
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

// MongoDB URI না থাকলে স্পষ্ট এরর দেখানো হবে
if (!mongoUri) {
  throw new Error("MONGODB_URI is missing in .env");
}

// সার্ভারের সাথে একই HaatNexus ডাটাবেস ব্যবহার করা হবে
const client = new MongoClient(mongoUri);
const db = client.db("HaatNexus");

// BetterAuth সার্ভার কনফিগারেশন
export const auth = betterAuth({
  appName: "HaatNexus",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, {
    client,

    // লোকাল stand-alone MongoDB-তে transaction কাজ না করায় বন্ধ রাখা হয়েছে
    transaction: false,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (
        ctx.path !== "/sign-up/email" &&
        ctx.path !== "/change-password" &&
        ctx.path !== "/reset-password"
      ) {
        return;
      }

      const body = ctx.body as Record<string, unknown> | undefined;
      const passwordValue =
        ctx.path === "/sign-up/email" ? body?.password : body?.newPassword;
      if (typeof passwordValue !== "string") {
        return;
      }

      if (passwordValue.length < 6) {
        throw APIError.from("BAD_REQUEST", {
          message: "Password must be at least 6 characters",
          code: "PASSWORD_TOO_SHORT",
        });
      }
      if (!/[A-Z]/.test(passwordValue) || !/[a-z]/.test(passwordValue)) {
        throw APIError.from("BAD_REQUEST", {
          message:
            "Password must contain at least one uppercase and one lowercase letter",
          code: "WEAK_PASSWORD",
        });
      }
    }),
  },

  // Google key দেওয়া থাকলে তবেই Google লগইন চালু হবে
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : undefined,

  // Express-এ JWT যাচাইয়ের জন্য প্লাগইন
  plugins: [jwt()],

  user: {
    // users কollection নাম ও image → profileImage ম্যাপিং
    modelName: "users",
    fields: {
      image: "profileImage",
    },

    // কাস্টম ইউজার ফিল্ড (role/sellerStatus/isBanned ক্লায়েন্ট পাঠাতে পারবে না)
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "user",
        input: false,
      },
      sellerStatus: {
        type: "string",
        required: false,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
      },
      address: {
        type: "string",
        required: false,
      },
      businessName: {
        type: "string",
        required: false,
      },
      businessDescription: {
        type: "string",
        required: false,
      },
      isBanned: {
        type: "boolean",
        required: true,
        defaultValue: false,
        input: false,
      },
      wishlist: {
        type: "string[]",
        required: true,
        defaultValue: [],
        input: false,
      },
      wantsToSell: {
        type: "boolean",
        required: false,
      },
    },
  },

  // ইউজার তৈরির সময় role ঠিক করা, কোনো admin সাইন-আপ থেকে আসবে না
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // বিক্রেতা হতে চাইলে role seller ও status pending, নাহলে user
          const wantsToSell = user.wantsToSell === true;

          return {
            data: {
              ...user,
              role: wantsToSell ? "seller" : "user",
              sellerStatus: wantsToSell ? "pending" : undefined,
              isBanned: false,
            },
          };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          try {
            // ব্যান করা ইউজারের session তৈরি বন্ধ করা হবে
            const existingUser = await db
              .collection<StoredUser>("users")
              .findOne({ _id: new ObjectId(session.userId) });

            if (existingUser && existingUser.isBanned === true) {
              return false;
            }

            return;
          } catch (error) {
            // ডাটাবেস সমস্যা হলে লগইন ব্লক না করে এরর লগ করা হবে
            console.error("Failed to check banned user", error);
            return;
          }
        },
      },
    },
  },
});
