// app/layout.tsx

import Header from '@/ui/Home/Header';
import SidebarLeft from '@/ui/Home/SidebarLeft';
import SidebarRight from '@/ui/Home/SidebarRight';
import { Metadata } from 'next';


export const metadata: Metadata = {
  title: {
    template: '%s | X Builder',
    default: 'Home',
  },
  description: "X Builder Project",
};



export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <div className="flex flex-1">
        <SidebarLeft />
        <main className="flex-1 p-4 overflow-auto">{children}</main>
        <SidebarRight />

      </div>
    </div>
  );
}
