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
      <GoogleTag nonce={nonce} />
      {children}
    </>
  );
}
