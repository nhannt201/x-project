// app/layout.tsx

import { Metadata } from 'next';


export const metadata: Metadata = {
  title: 'Lịch sử giao dịch'
};



export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {



  return children


}
