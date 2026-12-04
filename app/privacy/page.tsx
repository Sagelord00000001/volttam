import type { Metadata } from "next";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How Volttam collects, uses and protects personal information under the NDPR, including website enquiries, newsletter subscriptions and property or paint requests.",
  path: "/privacy",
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

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main style={{ background: "var(--surface)", padding: "clamp(48px,7vw,88px) clamp(16px,4vw,32px)" }}>
        <div style={card}>
          <p style={{ margin: "0 0 4px", fontSize: 13, color: "var(--muted)", fontFamily: "var(--font-jakarta)" }}>
            Last updated: October 2026
          </p>
          <h1 style={{ margin: "0 0 8px", font: "800 clamp(26px,3.6vw,36px)/1.1 var(--font-jakarta)", color: "var(--ink)", letterSpacing: "-.02em" }}>
            Privacy Policy
          </h1>
          <p style={pStyle}>
            Volttam Limited (&quot;Volttam&quot;, &quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, and safeguard information when you visit our website at <strong>volttam.com</strong> or engage with our real estate and paint services. It also describes your rights under the Nigeria Data Protection Regulation (NDPR) 2019, issued by the National Information Technology Development Agency (NITDA).
          </p>
          <p style={pStyle}>
            Please read this policy carefully. If you disagree with its terms, please discontinue use of our site.
          </p>

          <h2 style={h2Style}>1. Information We Collect</h2>
          <p style={pStyle}>We may collect the following categories of personal information:</p>
          <ul style={ulStyle}>
            <li><strong>Identity and contact data:</strong> Your name, phone number, email address, and state of residence when you fill in our enquiry or contact forms.</li>
            <li><strong>Property enquiry data:</strong> Details of properties or paint products you express interest in, including budget range and preferred location.</li>
            <li><strong>Usage data:</strong> Information your browser sends automatically — IP address, browser type, pages visited, time on site, and referring URL.</li>
            <li><strong>Communication data:</strong> Records of correspondence if you contact us via email, WhatsApp, or our website forms.</li>
          </ul>
          <p style={pStyle}>
            We do not collect sensitive personal data (e.g., financial account numbers, health information) through our website.
          </p>

          <h2 style={h2Style}>2. How We Use Your Information</h2>
          <p style={pStyle}>We use the information we collect to:</p>
          <ul style={ulStyle}>
            <li>Respond to your property or paint product enquiries and schedule viewings or consultations.</li>
            <li>Send you relevant listings, paint products, offers, and updates. When you subscribe to our newsletter or place an order through the website, we may add your email address to our updates list. You can unsubscribe at any time using the link in those emails or by contacting us.</li>
            <li>Improve and personalise your experience on our website.</li>
            <li>Analyse site traffic and usage patterns to improve performance.</li>
            <li>Comply with legal obligations and enforce our Terms of Service.</li>
          </ul>
          <p style={pStyle}>
            We will only process your personal data where we have a lawful basis to do so — typically your consent, performance of a contract, or our legitimate business interest.
          </p>

          <h2 style={h2Style}>3. Data Sharing and Disclosure</h2>
          <p style={pStyle}>We do not sell your personal information. We may share your data with:</p>
          <ul style={ulStyle}>
            <li><strong>Service providers:</strong> Trusted third parties that help us operate our website and business (e.g., hosting, analytics, email delivery), bound by confidentiality obligations.</li>
            <li><strong>Property partners:</strong> Where you enquire about a specific development, we may share your contact details with the relevant developer or agent to facilitate your request.</li>
            <li><strong>Law enforcement / regulators:</strong> Where required by Nigerian law or a valid court order.</li>
          </ul>
          <p style={pStyle}>
            We do not transfer your personal data outside Nigeria unless equivalent data protection safeguards are in place.
          </p>

          <h2 style={h2Style}>4. Cookies</h2>
          <p style={pStyle}>
            Our website uses cookies and similar tracking technologies to enhance your experience. Please see our <a href="/cookies" style={{ color: "var(--green)", fontWeight: 600 }}>Cookie Policy</a> for full details on what we use and how to control them.
          </p>

          <h2 style={h2Style}>5. Data Retention</h2>
          <p style={pStyle}>
            We retain your personal information only for as long as necessary to fulfil the purposes described in this policy, or as required by law. Enquiry data is typically retained for 24 months after last contact, after which it is securely deleted.
          </p>

          <h2 style={h2Style}>6. Your Rights Under the NDPR</h2>
          <p style={pStyle}>As a data subject under the Nigeria Data Protection Regulation, you have the right to:</p>
          <ul style={ulStyle}>
            <li><strong>Access:</strong> Request a copy of the personal data we hold about you.</li>
            <li><strong>Rectification:</strong> Request correction of inaccurate or incomplete data.</li>
            <li><strong>Erasure:</strong> Request deletion of your personal data where there is no longer a lawful basis for processing.</li>
            <li><strong>Restriction:</strong> Request that we limit how we use your data in certain circumstances.</li>
            <li><strong>Objection:</strong> Object to processing based on our legitimate interests.</li>
            <li><strong>Data portability:</strong> Receive your data in a structured, machine-readable format.</li>
            <li><strong>Withdraw consent:</strong> Where processing is based on consent, you may withdraw it at any time without affecting prior processing.</li>
          </ul>
          <p style={pStyle}>
            To exercise any of these rights, contact us using the details below. We will respond within 30 days. You also have the right to lodge a complaint with NITDA if you believe your data rights have been violated.
          </p>

          <h2 style={h2Style}>7. Security</h2>
          <p style={pStyle}>
            We implement appropriate technical and organisational measures to protect your personal information against unauthorised access, loss, or disclosure. However, no method of transmission over the internet is 100% secure and we cannot guarantee absolute security.
          </p>

          <h2 style={h2Style}>8. Third-Party Links</h2>
          <p style={pStyle}>
            Our website may contain links to third-party websites. We are not responsible for the privacy practices of those sites and encourage you to read their privacy policies.
          </p>

          <h2 style={h2Style}>9. Changes to This Policy</h2>
          <p style={pStyle}>
            We may update this Privacy Policy from time to time. The &quot;Last updated&quot; date at the top will reflect any changes. We encourage you to review this page periodically.
          </p>

          <h2 style={h2Style}>10. Contact Us</h2>
          <p style={pStyle}>
            For data privacy requests, questions, or complaints, please contact our Data Protection Officer:
          </p>
          <ul style={ulStyle}>
            <li>Email: <a href="mailto:privacy@volttam.com" style={{ color: "var(--green)" }}>privacy@volttam.com</a></li>
            <li>General enquiries: <a href="mailto:hello@volttam.com" style={{ color: "var(--green)" }}>hello@volttam.com</a></li>
            <li>Address: Volttam Limited, Lagos, Nigeria</li>
          </ul>
        </div>
      </main>
      <Footer />
    </>
  );
}
