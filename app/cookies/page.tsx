import type { Metadata } from "next";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Cookie Policy",
  description:
    "How Volttam uses cookies and similar technologies on its website, what each category is for, and how you can control them.",
  path: "/cookies",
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

const tableStyle: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: 14,
  color: "var(--body)",
  margin: "0 0 20px",
};

const thStyle: React.CSSProperties = {
  textAlign: "left",
  padding: "10px 12px",
  background: "var(--surface)",
  color: "var(--ink)",
  fontFamily: "var(--font-jakarta)",
  fontWeight: 700,
  border: "1px solid var(--line)",
};

const tdStyle: React.CSSProperties = {
  padding: "10px 12px",
  border: "1px solid var(--line)",
  verticalAlign: "top",
  lineHeight: 1.55,
};

export default function CookiesPage() {
  return (
    <>
      <Header />
      <main style={{ background: "var(--surface)", padding: "clamp(48px,7vw,88px) clamp(16px,4vw,32px)" }}>
        <div style={card}>
          <p style={{ margin: "0 0 4px", fontSize: 13, color: "var(--muted)", fontFamily: "var(--font-jakarta)" }}>
            Last updated: October 2026
          </p>
          <h1 style={{ margin: "0 0 8px", font: "800 clamp(26px,3.6vw,36px)/1.1 var(--font-jakarta)", color: "var(--ink)", letterSpacing: "-.02em" }}>
            Cookie Policy
          </h1>
          <p style={pStyle}>
            This Cookie Policy explains how Volttam Limited (&quot;Volttam&quot;, &quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) uses cookies and similar technologies when you visit <strong>volttam.com</strong>. It should be read alongside our <a href="/privacy" style={{ color: "var(--green)", fontWeight: 600 }}>Privacy Policy</a>.
          </p>

          <h2 style={h2Style}>1. What Are Cookies?</h2>
          <p style={pStyle}>
            Cookies are small text files placed on your device (computer, tablet, or phone) when you visit a website. They are widely used to make websites work more efficiently, remember your preferences, and provide information to the site owner. Cookies do not give us direct access to your device and cannot harm your files.
          </p>

          <h2 style={h2Style}>2. Cookies We Use</h2>
          <p style={pStyle}>
            We use a small set of essential cookies. We also use Google Tag Manager to load measurement tags; those tags may set cookies from Google when they are configured in our container. The table below describes the categories currently in use or available in our tag setup.
          </p>

          <div style={{ overflowX: "auto", margin: "0 0 14px" }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Category</th>
                  <th style={thStyle}>Cookie / Key</th>
                  <th style={thStyle}>Purpose</th>
                  <th style={thStyle}>Duration</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={tdStyle}><strong>Essential</strong></td>
                  <td style={tdStyle}>Session cookie</td>
                  <td style={tdStyle}>Keeps you logged in or maintains your form state during a visit. Required for the site to function.</td>
                  <td style={tdStyle}>Session (deleted when browser closes)</td>
                </tr>
                <tr>
                  <td style={tdStyle}><strong>Essential</strong></td>
                  <td style={tdStyle}>volttam_cookie_consent (local storage)</td>
                  <td style={tdStyle}>Stores your cookie notice acknowledgement so we do not show it again on every visit.</td>
                  <td style={tdStyle}>Persistent until you clear site data</td>
                </tr>
                <tr>
                  <td style={tdStyle}><strong>Analytics</strong> (when configured)</td>
                  <td style={tdStyle}>Google Analytics cookies</td>
                  <td style={tdStyle}>Used to understand aggregate site usage — pages visited, session duration, and referral source — when an analytics tag is active. Set by Google.</td>
                  <td style={tdStyle}>Set by Google; see Google&apos;s Cookie Policy</td>
                </tr>
                <tr>
                  <td style={tdStyle}><strong>Advertising / measurement</strong> (when configured)</td>
                  <td style={tdStyle}>Google Ads cookies</td>
                  <td style={tdStyle}>Used to measure conversions when an advertising or measurement tag is active. Set by Google.</td>
                  <td style={tdStyle}>Set by Google; see Google&apos;s Cookie Policy</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p style={pStyle}>
            <strong>Third-party tags:</strong> Google Tag Manager loads the measurement tags configured for this site. We do not directly embed social media tracking pixels or other retargeting technology. Google&apos;s own cookie and privacy policies apply to cookies set by its services.
          </p>

          <h2 style={h2Style}>3. Essential Cookies</h2>
          <p style={pStyle}>
            Essential cookies are strictly necessary for the website to operate. They cannot be disabled without breaking core functionality such as form submission and session management. These cookies do not store any personally identifiable information beyond what is needed to maintain your session.
          </p>
          <p style={pStyle}>
            Because they are strictly necessary, we do not require your consent to set essential cookies. However, we still disclose them here in the interest of full transparency.
          </p>

          <h2 style={h2Style}>4. Analytics and Measurement</h2>
          <p style={pStyle}>
            We use Google Tag Manager to manage the measurement tags on this site. Google Analytics tags, when active, help us understand aggregate site usage such as page views, session duration and referral sources. Google Ads or other measurement tags, when active, may be used to measure conversions. These tags can set cookies from Google. You can block them through your browser settings or Google&apos;s ad settings; see Google&apos;s Cookie Policy for details.
          </p>

          <h2 style={h2Style}>5. How to Control Cookies</h2>
          <p style={pStyle}>
            You have full control over non-essential cookies. You can manage or delete cookies at any time through your browser settings:
          </p>
          <ul style={{ margin: "0 0 14px", paddingLeft: 22, fontSize: 15, lineHeight: 1.7, color: "var(--body)" }}>
            <li><strong>Google Chrome:</strong> Settings &rarr; Privacy and security &rarr; Cookies and other site data</li>
            <li><strong>Mozilla Firefox:</strong> Settings &rarr; Privacy &amp; Security &rarr; Cookies and Site Data</li>
            <li><strong>Safari:</strong> Preferences &rarr; Privacy &rarr; Manage Website Data</li>
            <li><strong>Microsoft Edge:</strong> Settings &rarr; Cookies and site permissions &rarr; Manage and delete cookies</li>
          </ul>
          <p style={pStyle}>
            Please note that disabling or deleting essential cookies may affect how the website functions. Blocking all cookies may prevent you from submitting forms or using interactive features.
          </p>

          <h2 style={h2Style}>6. Third-Party Cookies</h2>
          <p style={pStyle}>
            Google Tag Manager and the Google measurement tags configured in it are third-party services and may set cookies when you use the site. We do not currently embed social media widgets or YouTube videos that would set cookies on our behalf. If this changes, we will update this policy accordingly.
          </p>

          <h2 style={h2Style}>7. Updates to This Policy</h2>
          <p style={pStyle}>
            We may update this Cookie Policy from time to time, particularly as we introduce new site features. The &quot;Last updated&quot; date at the top reflects the most recent revision. We encourage you to check back periodically.
          </p>

          <h2 style={h2Style}>8. Contact Us</h2>
          <p style={pStyle}>
            If you have any questions about our use of cookies, please contact us:
          </p>
          <ul style={{ margin: "0 0 14px", paddingLeft: 22, fontSize: 15, lineHeight: 1.7, color: "var(--body)" }}>
            <li>Email: <a href="mailto:hello@volttam.com" style={{ color: "var(--green)" }}>hello@volttam.com</a></li>
            <li>Data enquiries: <a href="mailto:privacy@volttam.com" style={{ color: "var(--green)" }}>privacy@volttam.com</a></li>
            <li>For more on how we handle your data, see our <a href="/privacy" style={{ color: "var(--green)", fontWeight: 600 }}>Privacy Policy</a>.</li>
          </ul>
        </div>
      </main>
      <Footer />
    </>
  );
}
