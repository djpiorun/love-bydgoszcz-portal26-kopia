import { ConvexCredentials } from "@convex-dev/auth/providers/ConvexCredentials";
import type { DataModel } from "../_generated/dataModel";
import { Scrypt } from "lucia";

function normalizeIdentifier(identifier: unknown) {
  return String(identifier || "").trim().toLowerCase();
}

export const passwordAuth = ConvexCredentials<DataModel>({
  id: "username-password",
  authorize: async (params, ctx) => {
    const identifier = normalizeIdentifier(params.identifier);
    const password = String(params.password || "");
    const db = (ctx as any).db;

    if (!identifier || !password) {
      throw new Error("Podaj login i hasło");
    }

    const user = identifier.includes("@")
      ? await db.query("users").withIndex("email", (q: any) => q.eq("email", identifier)).first()
      : await db.query("users").withIndex("usernameLowercase", (q: any) => q.eq("usernameLowercase", identifier)).first();

    if (!user?.passwordHash) {
      throw new Error("To konto nie ma jeszcze ustawionego hasła");
    }

    const valid = await new Scrypt().verify(user.passwordHash, password);
    if (!valid) {
      throw new Error("Nieprawidłowy login lub hasło");
    }

    return { userId: user._id };
  },
});
