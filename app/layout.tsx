import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PageProgressBar } from "@/components/page-progress-bar";
import { getProfile } from "@/lib/auth";
import { getUnreadMessageCount } from "@/lib/queries";
import { APP_NAME, CAMPUS_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} · ${CAMPUS_NAME}`,
    template: `%s · ${APP_NAME}`,
  },
  description: "Buy and sell used textbooks, electronics, and campus essentials — exclusively for SIT Tumakuru students.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const profile = await getProfile();
  const unreadMessages = profile ? await getUnreadMessageCount(profile.id) : 0;

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased bg-background text-foreground">
        <Providers>
          <PageProgressBar />
          <div className="flex min-h-screen flex-col">
            <SiteHeader profile={profile} unreadMessages={unreadMessages} />
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
            <SiteFooter signedIn={Boolean(profile)} />
          </div>
        </Providers>
      </body>
    </html>
  );
}
