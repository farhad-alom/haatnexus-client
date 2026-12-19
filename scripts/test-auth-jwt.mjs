// JWT smoke test (temporary): signs up a test user and requests a JWT.
import { MongoClient } from "mongodb";
import { auth } from "../lib/auth.ts";

const email = `phase7-jwt-${Date.now()}@example.com`;
const client = new MongoClient(process.env.MONGODB_URI);

try {
  await client.connect();
  const db = client.db("HaatNexus");

  const signup = await auth.api.signUpEmail({
    body: { name: "JWT Test", email, password: "Test@12345" },
    returnHeaders: true,
  });
  const cookie = signup.headers.get("set-cookie");
  const token = await auth.api.getToken({ headers: new Headers({ cookie: cookie ?? "" }) });

  console.log("TOKEN_OK", typeof token.token === "string", token.token.split(".").length === 3);
} catch (error) {
  console.error("JWT_TEST_FAILED", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await dbCleanup();
  await client.close();
  process.exit(process.exitCode ?? 0);
}

async function dbCleanup() {
  const users = await client
    .db("HaatNexus")
    .collection("users")
    .find({ email: { $regex: "^phase7-jwt-" } })
    .toArray();
  for (const user of users) {
    const id = String(user._id);
    await client.db("HaatNexus").collection("accounts").deleteMany({ userId: id });
    await client.db("HaatNexus").collection("sessions").deleteMany({ userId: id });
  }
  await client.db("HaatNexus").collection("users").deleteMany({ email: { $regex: "^phase7-jwt-" } });
}
