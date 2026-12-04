import type { Metadata } from "next";
import { Bebas_Neue, Space_Grotesk, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "./editorial.css";
import { siteUrl } from "@/lib/site";
import { AsciiBackground } from "@/components/ui/AsciiBackground";
import { TargetCursor } from "@/components/ui/TargetCursor";

const directionContract = `<!--
THESIS: Apresentar o trabalho técnico de Wederson com direção dark tech em Azul Royal e composição editorial.
OWN-WORLD: Azul escuro profundo (#050811), superfícies navy (#0c1324 / #141f38), texto gelo (#eef3ff) e acentos em Azul Royal (#4f8cff / #2563eb / #1d4ed8); Bebas Neue em títulos, Space Grotesk no corpo e Cormorant Garamond nas passagens editoriais.
STORY: Retrato e especialidades, caminhos diretos, faixa de impacto, projetos com evidências, trajetória, processo e contato.
FIRST VIEWPORT: Título em três linhas à esquerda e retrato real à direita. Conteúdo visível sem depender de animação.
FORM: Identidade Azul Royal Tech com fundo ASCII interativo, cursor magnético e wordmark halftone no rodapé.
-->`;

const editorialDisplay = Bebas_Neue({ variable: "--font-display", subsets: ["latin"], weight: "400", display: "swap" });
const editorialSans = Space_Grotesk({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const editorialSerif = localFont({
  variable: "--font-editorial",
  src: [
    { path: "./fonts/CormorantGaramond-Regular.ttf", weight: "300 700", style: "normal" },
    { path: "./fonts/CormorantGaramond-Italic.ttf", weight: "300 700", style: "italic" },
  ],
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl ?? "http://localhost:3000"),
  ...(siteUrl ? { alternates: { canonical: "/" } } : {}),
  authors: [{ name: "Wederson Ferreira" }],
  robots: { index: Boolean(siteUrl) && process.env.VERCEL_ENV !== "preview", follow: true },
  title: { default: "Wederson Ferreira | Back-end, Automação e Dados", template: "%s | Wederson Ferreira" },
  description: "Desenvolvedor focado em back-end, automação, APIs e processamento de dados com Python, PHP e SQL.",
  openGraph: {
    title: "Wederson Ferreira | Back-end, Automação e Dados",
    description: "Desenvolvimento de sistemas e soluções técnicas com Python, PHP, SQL e APIs.",
    locale: "pt_BR",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${editorialDisplay.variable} ${editorialSans.variable} ${editorialSerif.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body>
        <AsciiBackground />
        <TargetCursor />
        <template id="design-direction" dangerouslySetInnerHTML={{ __html: directionContract }} />
        <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
        {children}
      </body>
    </html>
  );
}
