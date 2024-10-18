// app/layout.tsx

import Header from '@/ui/Home/Header';
import SidebarLeft from '@/ui/Home/SidebarLeft';
import SidebarRight from '@/ui/Home/SidebarRight';
import { Metadata } from 'next';
import { getUserBalance, getUserInfo } from '../actions/usersActions';
import { HeaderHomeProps } from '@/types/header';


export const metadata: Metadata = {
  title: {
    template: '%s | UYU',
    default: 'Home',
  },
  description: "UYU Web Design",
};

const fetchUserProfile = async () => {
  'use server'
  const balance = await getUserBalance()
  const userInfo = await getUserInfo()
  return {
    balance: balance,
    name: userInfo?.fullName,
    email: userInfo?.email
  }
}

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {

  const userProfile = await fetchUserProfile()

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header userProfile={userProfile as HeaderHomeProps} />
      <div className="flex flex-1">
        <SidebarLeft />
        <main className="flex-1 h-screen overflow-y-auto bg-gray-100">{children}</main>
        <SidebarRight />

      </div>
    </div>
  );
}
