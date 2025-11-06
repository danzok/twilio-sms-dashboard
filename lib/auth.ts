import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import { account, session, user, verification } from "@/db/schema/auth";
import { approvedUser } from "@/db/schema/approved-users";
import { EmailService } from "@/lib/email";
import { eq } from "drizzle-orm";

const emailService = new EmailService();

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "pg",
        schema: {
            user: user,
            account: account,
            session: session,
            verification: verification,
        }
    }),
    emailAndPassword: {
        enabled: false,
    },
    email: {
        async sendVerificationEmail({ user, url }) {
            await emailService.sendMagicLink(user.email, url.split('/').pop()!);
        },
        sendResetPassword: false,
        sendSignInEmail: async ({ user, url }) => {
            await emailService.sendMagicLink(user.email, url.split('/').pop()!);
        },
    },
    magicLink: {
        enabled: true,
        requireEmailBeforeSignIn: true,
    },
    session: {
        expiresIn: 60 * 60 * 24 * 7, // 7 days
        updateAge: 60 * 60 * 24, // 1 day
        cookieCache: {
            enabled: true,
            maxAge: 5 * 60, // 5 minutes
        }
    },
    account: {
        accountLinking: {
            enabled: false,
        },
    },
    // Custom middleware to check if user is approved
    hooks: {
        after: [
            {
                matcher: 'sign-in',
                handler: async (ctx) => {
                    const { user } = ctx;
                    const approvedUserRecord = await db.select()
                        .from(approvedUser)
                        .where(eq(approvedUser.email, user.email))
                        .limit(1);

                    if (approvedUserRecord.length === 0 || !approvedUserRecord[0].isActive) {
                        throw new Error('Your email is not approved for access. Please contact the administrator.');
                    }
                }
            }
        ]
    }
});