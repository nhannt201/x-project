import { Metadata } from "next";
import { getUserBalance, getUserInfo } from "@/app/actions/usersActions";
import { HeaderHomeProps } from "@/types/header";
import HomeLayoutWrapper from "@/ui/Home/HomeLayoutWrapper";
import { getProjectStorage } from "@/app/actions/projectActions";
import { getPublicKey } from "@/app/actions/rsaActions";

export const metadata: Metadata = {
  title: {
    template: "%s | UYU",
    default: "Home",
  },
  description: "UYU Web Design",
};

const fetchUserProfile = async () => {
  "use server";
  const balance = await getUserBalance();
  const userInfo = await getUserInfo();
  const publicKey = await getPublicKey();
  return {
    id: userInfo?.id,
    balance: balance,
    plan_upgrade: userInfo?.plan_upgrade,
    name: userInfo?.fullName,
    email: userInfo?.email,
    expiration_date: userInfo?.expiration_date,
    start_plan_date: userInfo?.start_plan_date,
    total_media_sizes: userInfo?.total_media_sizes,
    publicKey: btoa(publicKey),
  };
};

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const userProfile = (await fetchUserProfile()) as HeaderHomeProps;

  const projectStorage = await getProjectStorage();
  return (
    <HomeLayoutWrapper
      userProfile={userProfile}
      projectStorage={projectStorage}
    >
      {children}
    </HomeLayoutWrapper>
  );
}
