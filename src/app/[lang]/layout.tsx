import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { getDictionary, Locale } from "@/app/[lang]/dictionaries";
import { getAuthenticatedUser } from "@/utils/supabase/server";
import AdminLayout from "@/components/layout/AdminLayout";

const inter = Inter({ subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = {
  title: "Ban Hàng Restaurant",
  description: "Trải nghiệm ẩm thực và cà phê tuyệt vời",
};

export async function generateStaticParams() {
  return [{ lang: 'vi' }, { lang: 'en' }]
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = await getDictionary(lang as Locale);
  const { user } = await getAuthenticatedUser();
  
  return (
    <html lang={lang} suppressHydrationWarning>
      <body className={`${inter.className} bg-background text-foreground transition-colors duration-300 antialiased`} suppressHydrationWarning>
        <ThemeProvider>
          <AdminLayout lang={lang} dict={dict} userEmail={user?.email}>
            {children}
          </AdminLayout>
        </ThemeProvider>
      </body>
    </html>
  );
}
