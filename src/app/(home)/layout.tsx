// app/layout.tsx

import Header from '@/ui/Home/Header';
import SidebarLeft from '@/ui/Home/SidebarLeft';
import SidebarRight from '@/ui/Home/SidebarRight';
import { Metadata } from 'next';


export const metadata: Metadata = {
  title: {
    template: '%s | UYU',
    default: 'Home',
  },
  description: "UYU Design Website",
};



export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header />
      <div className="flex flex-1">
        <SidebarLeft />
        <main className="flex-1 p-4 h-screen overflow-y-auto bg-gray-100">{children}</main>
        <SidebarRight />

      </div>
    </div>
  );
}
