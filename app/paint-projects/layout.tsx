import GoogleTag from "@/app/components/GoogleTag";

export default function PaintProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <GoogleTag />
      {children}
    </>
  );
}
