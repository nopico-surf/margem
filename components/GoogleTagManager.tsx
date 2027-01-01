"use client";

import Script from "next/script";
import { HOST_LOCAL } from "@/lib/host-local";
import { ROTA_COM_RESPOSTAS, ROTA_SEM_MEDICAO } from "@/lib/sem-medicao";

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const googleTagManagerId = process.env.NEXT_PUBLIC_GTM_ID;

export function GoogleTagManager() {
  if (!googleTagManagerId) return null;

  return (
    <>
      <Script id="gtm-consent-default" strategy="beforeInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag('consent', 'default', {
  analytics_storage: 'granted',
  ad_storage: 'granted',
  ad_user_data: 'granted',
  ad_personalization: 'granted',
  functionality_storage: 'denied',
  personalization_storage: 'denied',
  security_storage: 'granted'
});`}
      </Script>
      {/* A checagem de host roda no navegador: no servidor não dá pra saber de onde a página foi aberta.
          GA e Clarity vêm como tags do GTM, então bloquear o GTM bloqueia os dois. Na página de
          pagamento (ROTA_SEM_MEDICAO) e nas telas com respostas do Prumo (ROTA_COM_RESPOSTAS) ele também não
          carrega. */}
      <Script id="google-tag-manager" strategy="afterInteractive">
        {`var semMedicao=false;try{var q=new URLSearchParams(window.location.search).get('sem_medicao');semMedicao=q==='1'||(q!=='0'&&window.localStorage.getItem('margem-sem-medicao')==='1')}catch(e){}
if (!semMedicao && !new RegExp(${JSON.stringify(HOST_LOCAL.source)}).test(window.location.hostname) && !new RegExp(${JSON.stringify(ROTA_SEM_MEDICAO.source)}).test(window.location.pathname) && !new RegExp(${JSON.stringify(ROTA_COM_RESPOSTAS.source)}).test(window.location.pathname)) (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${googleTagManagerId}');`}
      </Script>
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${googleTagManagerId}`}
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
          title="Google Tag Manager"
        />
      </noscript>
    </>
  );
}
