// app/layout.tsx

import Header from '@/ui/Home/Header';
import Sidebar from '@/ui/Home/Sidebar';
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
        <Sidebar />
        <main className="flex-1 p-4 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
