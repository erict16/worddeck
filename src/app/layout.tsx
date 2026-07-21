import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import { UserStateProvider } from "@/components/UserStateProvider";
import { SyncBootstrap } from "@/components/SyncBootstrap";
import { AppHeader } from "@/components/AppHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lumen Words — Learn vocabulary in English",
  description:
    "Calm English flashcards with real UK/US audio. Review what is due, learn a few new words each day.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://lumen-words.vercel.app",
  ),
};

export const viewport: Viewport = {
  themeColor: "#0c1222",
  colorScheme: "dark light",
};

const themeBoot = `
(function(){
  try {
    var t = localStorage.getItem('lumen:theme');
    var ok = t==='midnight'||t==='paper'||t==='mist'||t==='grove';
    t = ok ? t : 'midnight';
    document.documentElement.dataset.theme = t;
    var schemes = {midnight:'dark',paper:'light',mist:'light',grove:'dark'};
    document.documentElement.style.colorScheme = schemes[t] || 'dark';
  } catch (e) {
    document.documentElement.dataset.theme = 'midnight';
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body className="min-h-screen antialiased">
              <ThemeProvider>
                <UserStateProvider>
                  <SyncBootstrap />
                  <div className="flex min-h-screen flex-col">
                    <AppHeader />
                    <main className="flex-1">{children}</main>
                    <footer
                      className="border-t py-4 text-center text-xs lw-subtle"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <div className="mx-auto flex max-w-lg flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4">
                        <span>© {new Date().getFullYear()} Lumen Words</span>
                        <a href="/mobile" className="hover:opacity-80">
                          Mobile?
                        </a>
                        <a href="/settings" className="hover:opacity-80">
                          Settings
                        </a>
                      </div>
                    </footer>
                  </div>
                </UserStateProvider>
              </ThemeProvider>
            </body>
    </html>
  );
}
