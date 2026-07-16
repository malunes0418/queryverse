import type { Metadata, Viewport } from "next";
import { Anybody, Noticia_Text, Recursive } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

const anybody = Anybody({
  variable: "--font-anybody",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const noticiaText = Noticia_Text({
  variable: "--font-noticia",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const recursive = Recursive({
  variable: "--font-recursive",
  subsets: ["latin"],
  axes: ["MONO", "CASL"],
  display: "swap",
});

const siteUrl = "https://queryverse.dev";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Queryverse — The Query Observatory",
    template: "%s · Queryverse",
  },
  description:
    "An interactive atlas of SQL, NoSQL, and vector databases. Watch one book-discovery specimen transform through relational, document, key-value, wide-column, graph, and vector models.",
  keywords: [
    "SQL",
    "NoSQL",
    "vector database",
    "database design",
    "relational database",
    "document database",
    "graph database",
    "embeddings",
  ],
  openGraph: {
    title: "Queryverse — The Query Observatory",
    description:
      "Watch one book-discovery specimen transform through relational, NoSQL, and vector models.",
    url: siteUrl,
    siteName: "Queryverse",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Queryverse — The Query Observatory",
    description:
      "Watch one book-discovery specimen transform through relational, NoSQL, and vector models.",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#faf8f4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anybody.variable} ${noticiaText.variable} ${recursive.variable}`}
    >
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
