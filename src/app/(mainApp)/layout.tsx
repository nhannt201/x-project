
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    template: '%s | UYU',
    default: 'Home',
  },
  description: "UYU Web Design",
};



export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {


  return children
}
