import "./globals.css";
import { SiteThemeProvider } from "@/components/SiteThemeProvider";

export const metadata = {
  title: "SITUC",
  description: "समाजबादी स्वतन्त्र ट्रेड युनियन महासघं नेपाल को आधिकारिक वेबसाइट ।",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#171717]">
        <SiteThemeProvider>{children}</SiteThemeProvider>
      </body>
    </html>
  );
}
