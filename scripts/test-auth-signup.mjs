// Phase 7 signup test (temporary): creates test users, checks DB records, then removes them.
import { MongoClient } from "mongodb";
import { auth } from "../lib/auth.ts";

const stamp = Date.now();
const emails = {
  normal: `phase7-normal-${stamp}@example.com`,
  seller: `phase7-seller-${stamp}@example.com`,
};
const client = new MongoClient(process.env.MONGODB_URI);

async function cleanup(db) {
  const oldUsers = await db
    .collection("users")
    .find({ email: { $regex: "^phase7-" } }, { projection: { _id: 1 } })
    .toArray();
  await db.collection("users").deleteMany({ email: { $regex: "^phase7-" } });
  for (const oldUser of oldUsers) {
    const id = String(oldUser._id);
    await db.collection("accounts").deleteMany({ userId: id });
    await db.collection("sessions").deleteMany({ userId: id });
  }
}

try {
  await client.connect();
  const db = client.db("HaatNexus");

  // Remove leftovers from earlier test runs
  await cleanup(db);

  // Normal signup
  const normal = await auth.api.signUpEmail({
    body: { name: "Normal Test", email: emails.normal, password: "Test@12345" },
  });
  const normalDoc = await db.collection("users").findOne({ email: emails.normal });
  console.log(
    "NORMAL",
    JSON.stringify({
      role: normalDoc?.role ?? null,
      isBanned: normalDoc?.isBanned ?? null,
      wishlist: normalDoc?.wishlist ?? null,
      profileImageField: Object.prototype.hasOwnProperty.call(normalDoc ?? {}, "profileImage"),
    })
  );

  // Client tries to send protected fields; BetterAuth should reject them
  let sellerResult = "SELLER_REJECTED";
  try {
    await auth.api.signUpEmail({
      body: {
        name: "Seller Test",
        email: emails.seller,
        password: "Test@12345",
        role: "admin",
        sellerStatus: "approved",
        isBanned: false,
        wantsToSell: true,
      },
    });
    sellerResult = "SELLER_UNEXPECTED_OK";
  } catch (error) {
    sellerResult = `SELLER_REJECTED (${error instanceof Error ? error.message.slice(0, 60) : "unknown"})`;
  }
  const sellerDoc = await db.collection("users").findOne({ email: emails.seller });
  console.log("SELLER", sellerResult, "stored:", sellerDoc !== null);

  // Valid seller signup through wantsToSell only
  const wantsSeller = await auth.api.signUpEmail({
    body: {
      name: "Wants Seller Test",
      email: emails.seller,
      password: "Test@12345",
      wantsToSell: true,
    },
  });
  const wantsDoc = await db.collection("users").findOne({ email: emails.seller });
  console.log(
    "WANTS_SELLER",
    JSON.stringify({ role: wantsDoc?.role ?? null, sellerStatus: wantsDoc?.sellerStatus ?? null })
  );

  // Ban the normal user and try to sign in
  await db.collection("users").updateOne({ email: emails.normal }, { $set: { isBanned: true } });
  let banResult = "SIGNIN_BLOCKED";
  try {
    await auth.api.signInEmail({
      body: { email: emails.normal, password: "Test@12345" },
    });
    banResult = "SIGNIN_UNEXPECTED_OK";
  } catch (error) {
    banResult = `SIGNIN_BLOCKED (${error instanceof Error ? error.message.slice(0, 60) : "unknown"})`;
  }
  console.log("BAN_TEST", banResult);

  // Cleanup test data
  await cleanup(db);
  await db.collection("accounts").deleteMany({ userId: normal.user.id });
  await db.collection("sessions").deleteMany({ userId: normal.user.id });
  console.log("CLEANUP_OK");
} catch (error) {
  console.error("SIGNUP_TEST_FAILED", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await client.close();

  // auth.ts-এর MongoClient খোলা থাকায় প্রসেস বন্ধ করতে হবে
  process.exit(process.exitCode ?? 0);
}
