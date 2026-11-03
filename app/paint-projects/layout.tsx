import { headers } from "next/headers";
import GoogleTag from "@/app/components/GoogleTag";

export default async function PaintProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <>
      {nonce && (
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `(function(){var n=${JSON.stringify(nonce)};window.__volttam_nonce=n;if(!window.__volttam_ce_patched){window.__volttam_ce_patched=true;var o=document.createElement.bind(document);document.createElement=function(t,opt){var el=o(t,opt);if(typeof t==='string'&&t.toLowerCase()==='script'){var active=window.__volttam_nonce;if(active){el.nonce=active;el.setAttribute('nonce',active);}}return el;};}})();`,
          }}
        />
      )}
      <GoogleTag nonce={nonce} />
      {children}
    </>
  );
}
