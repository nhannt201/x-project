import "./../styles/fonts.css";
import "./../styles/globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <html lang="vi">{children}</html>;
}
