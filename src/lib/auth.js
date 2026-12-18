import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { dayKey } from "@/lib/analytics";
import { isAdminEmail } from "@/lib/admin";

/** Records a login attempt. Never throws, so a logging failure can't block sign-in. */
function logLoginAttempt(data) {
  return prisma.loginEvent.create({ data }).catch((e) => {
    console.error("Login log failed:", e);
  });
}

/** Marks the user as seen today: updates lastSeenAt and the per-day activity row. */
async function recordDailyActivity(userId, lastSeenAt) {
  const now = new Date();
  const today = dayKey(now);
  if (lastSeenAt && dayKey(lastSeenAt) === today) return;
  try {
    await Promise.all([
      prisma.user.update({ where: { id: userId }, data: { lastSeenAt: now } }),
      prisma.activityDay.upsert({
        where: { userId_day: { userId, day: today } },
        create: { userId, day: today },
        update: {},
      }),
    ]);
  } catch (e) {
    console.error("Activity tracking failed:", e);
  }
}

export const authOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const attempt = {
          email: credentials.email,
          ip: req?.headers?.["x-forwarded-for"]?.split(",")[0]?.trim() || null,
          userAgent: req?.headers?.["user-agent"] || null,
        };

        try {
          // Find user in database
          const user = await prisma.user.findUnique({
            where: {
              email: credentials.email,
            },
          });

          if (!user || !user.password) {
            await logLoginAttempt({ ...attempt, success: false, reason: "no_user" });
            return null;
          }

          // Verify password
          const isValidPassword = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isValidPassword) {
            await logLoginAttempt({
              ...attempt,
              userId: user.id,
              success: false,
              reason: "bad_password",
            });
            return null;
          }

          await Promise.all([
            logLoginAttempt({ ...attempt, userId: user.id, success: true }),
            prisma.user
              .update({ where: { id: user.id }, data: { lastLoginAt: new Date() } })
              .catch((e) => console.error("lastLoginAt update failed:", e)),
          ]);

          return {
            id: user.id,
            email: user.email,
            name: user.name,
          };
        } catch (error) {
          console.error("Auth error:", error);
          await logLoginAttempt({ ...attempt, success: false, reason: "error" });
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/login",
    signUp: "/auth/register",
    error: "/auth/error",
  },
  callbacks: {
    async jwt({ token, user, account }) {
      // Initial sign in — store only the user id; data is always fetched fresh below
      if (account && user) {
        token.id = user.id;
      }

      // Always fetch fresh name/image from DB so cookie stays small and data is current
      if (token.id) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id },
          select: { name: true, image: true, lastSeenAt: true },
        });
        if (dbUser) {
          token.name = dbUser.name;
          token.image = dbUser.image ?? null;
          await recordDailyActivity(token.id, dbUser.lastSeenAt);
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.name = token.name;
        session.user.image = token.image ?? null;
        // Only used to show the Admin link; every admin route re-checks on the server.
        session.user.isAdmin = isAdminEmail(token.email);
      }
      return session;
    },
  },
};

// Function to refresh the access token
async function refreshAccessToken(token) {
  try {
    const url = "https://api.themoviedb.org/3/oauth/access_token";

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
      method: "POST",
      body: JSON.stringify({
        client_id: process.env.TMDB_CLIENT_ID,
        client_secret: process.env.TMDB_CLIENT_SECRET,
        grant_type: "refresh_token",
        refresh_token: token.refreshToken,
      }),
    });

    const refreshedTokens = await response.json();

    if (!response.ok) {
      throw refreshedTokens;
    }

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      accessTokenExpires: Date.now() + refreshedTokens.expires_in * 1000,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
    };
  } catch (error) {
    console.error("Error refreshing access token", error);

    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}

export default NextAuth(authOptions);
