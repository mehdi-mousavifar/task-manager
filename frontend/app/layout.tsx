export const metadata = {
  title: "Auth Boilerplate",
  description: "Next.js + RTK Query + DRF SimpleJWT",
};

import "./globals.css";
import Providers from "@/components/Providers";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="min-h-screen flex items-center justify-center p-4">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
