import "./globals.css";
import { LangProvider } from "../lib/i18n";

export const metadata = {
  title: "HakiQ",
  description: "Bilingual lecture-anchored question bank for Iraqi universities",
  manifest: "/manifest.json",
};

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  );
}
