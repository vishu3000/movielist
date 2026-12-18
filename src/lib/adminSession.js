import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";

/** Returns the session if the signed-in user is an admin, otherwise null. */
export async function getAdminSession(req, res) {
  const session = await getServerSession(req, res, authOptions);
  return isAdminEmail(session?.user?.email) ? session : null;
}
