import Header from "@/ui/Home/Header/Header";
import SidebarLeft from "@/ui/Home/SidebarLeft";
import SidebarRight from "@/ui/Home/SidebarRight";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header />
      <div className="flex flex-1">
        <SidebarLeft />
        <main className="flex-1 h-screen overflow-y-auto bg-gray-100">
          {children}
        </main>
        <SidebarRight />
      </div>
    </div>
  );
}
