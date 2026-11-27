import "./globals.css";

export const metadata = { title: "Keyhook", description: "Open source comment to DM for Instagram", robots: { index: false } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
