import type { Metadata, Viewport } from "next";
import { Inter, Urbanist } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import "./tema-escuro.css";
import "./tema-escuro-publico.css";
import "./tema-escuro-familia.css";
import "./tema-escuro-prumo.css";
import { GoogleTagManager } from "@/components/GoogleTagManager";
import { Medicao } from "@/components/Medicao";
import { MixpanelPageView } from "@/components/MixpanelPageView";
import { PixelPrumo } from "@/components/PixelPrumo";
import { OG_IMAGE_PADRAO, OG_SITE_NAME } from "@/lib/metadata";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-urbanist",
});

const URL_DO_SITE = "https://www.somosmargem.com.br";
const DESCRICAO =
  "Atendimento psicológico e psiquiátrico online com valor social e orientação para pessoas em uso de álcool e outras drogas";

export const metadata: Metadata = {
  metadataBase: new URL(URL_DO_SITE),
  title: "Margem",
  description: DESCRICAO,
  openGraph: {
    type: "website",
    title: "Margem",
    description: DESCRICAO,
    images: [OG_IMAGE_PADRAO],
    siteName: OG_SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE_PADRAO],
  },
};

// Dados estruturados pro Google entender o que é a Margem. O `sameAs` liga o site ao Instagram e ao
// grupo do Facebook (que se chama "Outros olhares sobre Álcool e outras Drogas", mas é da Margem): é
// como as máquinas entendem que são a mesma organização. Endereço canônico do grupo, sem o link de
// compartilhamento nem utm. O `logo` é o símbolo do favicon em PNG: buscadores e o ChatGPT não leem
// o icon.svg como logo da marca.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Margem",
  url: URL_DO_SITE,
  logo: `${URL_DO_SITE}/assets/logo-margem.png`,
  image: `${URL_DO_SITE}${OG_IMAGE_PADRAO.url}`,
  description: DESCRICAO,
  sameAs: ["https://instagram.com/somos_margem_", "https://www.facebook.com/groups/1462309285950947/"],
};

export const viewport: Viewport = {
  interactiveWidget: "resizes-visual",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${urbanist.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <GoogleTagManager />
        <Suspense fallback={null}>
          <MixpanelPageView />
          <PixelPrumo />
          <Medicao />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
