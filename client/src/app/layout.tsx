import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { AppShell } from "@/components/layout/AppShell";
import { APP_NAME } from "@/components/ui/Logo";
import { themeInitScript } from "@/utils/theme";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Analizá repositorios públicos de GitHub y clasificá sus issues con IA por tipo, prioridad y área.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: el script de tema agrega la clase `dark` antes de hidratar
    <html lang="es" suppressHydrationWarning className={`${inter.variable} ${jetbrains.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans text-sm">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
