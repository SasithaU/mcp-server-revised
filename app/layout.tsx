export const metadata = {
  title: "MCP Playground",
  description: "Resume Q&A and Email sender",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{fontFamily: "Inter, system-ui, sans-serif"}}>{children}</body>
    </html>
  );
}
