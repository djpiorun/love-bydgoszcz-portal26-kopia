import { ConvexCredentials } from "@convex-dev/auth/providers/ConvexCredentials";
import type { ConvexCredentialsConfig } from "@convex-dev/auth/server";
import type { DataModel } from "../_generated/dataModel";
import { internal } from "../_generated/api";
import type { Id } from "../_generated/dataModel";
import { Scrypt } from "lucia";

function normalizeIdentifier(identifier: unknown) {
  return String(identifier || "").trim().toLowerCase();
}

export const passwordAuth: ConvexCredentialsConfig = ConvexCredentials<DataModel>({
  id: "username-password",
  authorize: async (params, ctx): Promise<{ userId: Id<"users"> } | null> => {
    const identifier = normalizeIdentifier(params.identifier);
    const password = String(params.password || "");

    if (!identifier || !password) {
      throw new Error("Podaj login i hasło");
    }

    const user: { _id: Id<"users">; passwordHash?: string } | null = await ctx.runQuery(internal.users.getAuthUserByIdentifier, {
      identifier,
    });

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
