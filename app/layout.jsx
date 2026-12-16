import "@fontsource/rozha-one/400.css";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/600.css";
import "./globals.css";
import { wedding } from "@/lib/wedding";

export const metadata = {
  title: `${wedding.groomFirst} & ${wedding.brideFirst}'s wedding`,
  description: `${wedding.dates}, ${wedding.places}. Schedule and photos from every function.`,
  // Family ki website Google search mein na aaye.
  robots: { index: false, follow: false },
};

export const viewport = { themeColor: "#b80f55" };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
