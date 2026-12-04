import type { Metadata } from "next";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service",
  description:
    "The terms governing use of the Volttam website, property listings, paint orders, quotations and related services in Nigeria.",
  path: "/terms",
});

const card: React.CSSProperties = {
  background: "#fff",
  border: "1px solid var(--line)",
  borderRadius: 20,
  padding: "clamp(28px,5vw,52px) clamp(24px,5vw,48px)",
  maxWidth: 760,
  margin: "0 auto",
};

const h2Style: React.CSSProperties = {
  margin: "36px 0 10px",
  font: "700 20px var(--font-jakarta)",
  color: "var(--ink)",
};

const pStyle: React.CSSProperties = {
  margin: "0 0 14px",
  fontSize: 15,
  lineHeight: 1.7,
  color: "var(--body)",
};

const ulStyle: React.CSSProperties = {
  margin: "0 0 14px",
  paddingLeft: 22,
  fontSize: 15,
  lineHeight: 1.7,
  color: "var(--body)",
};

export default function TermsPage() {
  return (
    <>
      <Header />
      <main style={{ background: "var(--surface)", padding: "clamp(48px,7vw,88px) clamp(16px,4vw,32px)" }}>
        <div style={card}>
          <p style={{ margin: "0 0 4px", fontSize: 13, color: "var(--muted)", fontFamily: "var(--font-jakarta)" }}>
            Last updated: June 2026
          </p>
          <h1 style={{ margin: "0 0 8px", font: "800 clamp(26px,3.6vw,36px)/1.1 var(--font-jakarta)", color: "var(--ink)", letterSpacing: "-.02em" }}>
            Terms of Service
          </h1>
          <p style={pStyle}>
            Welcome to Volttam. These Terms of Service (&quot;Terms&quot;) govern your access to and use of the website at <strong>volttam.com</strong> and any related services operated by Volttam Limited (&quot;Volttam&quot;, &quot;we&quot;, &quot;our&quot;, or &quot;us&quot;). By accessing or using our website, you agree to be bound by these Terms. If you do not agree, please do not use our website.
          </p>

          <h2 style={h2Style}>1. Acceptance of Terms</h2>
          <p style={pStyle}>
            By visiting our website, submitting an enquiry, or otherwise interacting with our services, you confirm that you are at least 18 years old and have the legal capacity to enter into a binding agreement under the laws of the Federal Republic of Nigeria. If you are using the website on behalf of an organisation, you represent that you are authorised to bind that organisation to these Terms.
          </p>

          <h2 style={h2Style}>2. Use of the Website</h2>
          <p style={pStyle}>You agree to use our website only for lawful purposes and in accordance with these Terms. You must not:</p>
          <ul style={ulStyle}>
            <li>Use the site in any way that violates applicable Nigerian or international law or regulation.</li>
            <li>Transmit unsolicited advertising or promotional material (spam).</li>
            <li>Attempt to gain unauthorised access to any part of our site, server, or database.</li>
            <li>Scrape, crawl, or extract data from our site without our express written permission.</li>
            <li>Upload or transmit any content that is defamatory, offensive, or infringes on third-party rights.</li>
          </ul>
          <p style={pStyle}>
            We reserve the right to suspend or terminate access to any user who breaches these Terms without prior notice.
          </p>

          <h2 style={h2Style}>3. Property Listings</h2>
          <p style={pStyle}>
            All property listings, descriptions, prices, availability, and images published on this website are provided for informational purposes only. They do not constitute a legal offer or contract for sale or lease.
          </p>
          <ul style={ulStyle}>
            <li>Property details are subject to change without notice. Prices are indicative and may vary based on negotiation, currency fluctuation, or developer updates.</li>
            <li>Volttam acts as a real estate marketing and advisory platform. We are not a licensed estate agent for all listings on the site. Where applicable, transactions are handled by licensed estate agents or developers.</li>
            <li>We make reasonable efforts to ensure accuracy but do not warrant that listing information is complete, current, or error-free. Always verify details directly with the developer or agent before making financial commitments.</li>
            <li>Property investments carry risk. Past performance does not guarantee future value.</li>
          </ul>

          <h2 style={h2Style}>4. Paint Products</h2>
          <p style={pStyle}>
            Information about Volttam paint products — including product names, descriptions, colour references, coverage estimates, and pricing — is provided for guidance only.
          </p>
          <ul style={ulStyle}>
            <li>Prices are subject to change without notice and may vary by retailer or region within Nigeria.</li>
            <li>Colour swatches displayed on screen are approximations. Actual paint colour may differ due to monitor calibration, lighting, and surface type. We recommend requesting a physical sample before committing to a purchase.</li>
            <li>Coverage estimates are averages based on standard surfaces and two-coat application. Actual coverage may vary.</li>
          </ul>

          <h2 style={h2Style}>5. Intellectual Property</h2>
          <p style={pStyle}>
            All content on this website — including text, graphics, logos, images, property renders, and software — is the property of Volttam Limited or its licensors and is protected by Nigerian and international copyright law. You may not reproduce, distribute, or create derivative works from any content without our express written consent.
          </p>

          <h2 style={h2Style}>6. Disclaimer of Warranties</h2>
          <p style={pStyle}>
            Our website is provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind, either express or implied, including but not limited to implied warranties of merchantability, fitness for a particular purpose, or non-infringement. We do not warrant that the site will be uninterrupted, error-free, or free of viruses or other harmful components.
          </p>

          <h2 style={h2Style}>7. Limitation of Liability</h2>
          <p style={pStyle}>
            To the maximum extent permitted by applicable law, Volttam Limited shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of — or inability to use — the website or its content. This includes, without limitation, losses arising from reliance on property or product information published on the site.
          </p>
          <p style={pStyle}>
            Our total liability to you for any claim arising under these Terms shall not exceed the amount (if any) you paid to us in the 12 months preceding the claim.
          </p>

          <h2 style={h2Style}>8. Third-Party Links</h2>
          <p style={pStyle}>
            Our website may contain links to third-party websites, developers, or partner platforms. These links are provided for your convenience only. We do not endorse, control, or take responsibility for the content, privacy practices, or services of any third-party site.
          </p>

          <h2 style={h2Style}>9. Privacy</h2>
          <p style={pStyle}>
            Your use of this website is also governed by our <a href="/privacy" style={{ color: "var(--green)", fontWeight: 600 }}>Privacy Policy</a>, which is incorporated into these Terms by reference.
          </p>

          <h2 style={h2Style}>10. Governing Law and Dispute Resolution</h2>
          <p style={pStyle}>
            These Terms shall be governed by and construed in accordance with the laws of the Federal Republic of Nigeria. Any disputes arising out of or in connection with these Terms shall first be subject to good-faith negotiation between the parties. If unresolved, disputes shall be submitted to the exclusive jurisdiction of the courts of Nigeria.
          </p>

          <h2 style={h2Style}>11. Changes to These Terms</h2>
          <p style={pStyle}>
            We may update these Terms from time to time. The &quot;Last updated&quot; date at the top of this page reflects the most recent revision. Continued use of the website after changes are posted constitutes your acceptance of the revised Terms.
          </p>

          <h2 style={h2Style}>12. Contact Us</h2>
          <p style={pStyle}>
            If you have any questions about these Terms, please contact us:
          </p>
          <ul style={ulStyle}>
            <li>Email: <a href="mailto:hello@volttam.com" style={{ color: "var(--green)" }}>hello@volttam.com</a></li>
            <li>Address: Volttam Limited, Lagos, Nigeria</li>
          </ul>
        </div>
      </main>
      <Footer />
    </>
  );
}
