import { createContext, useContext } from "react";
import { PlanUpgradeResponse } from "@/types/user";

export type BaseUserType = {
  balance: number;
  plan: PlanUpgradeResponse;
  expiration_date: string | null;
  start_plan_date: string | null;
  userId: number;
  name: string;
  email: string;
  projectStorage: number;
  total_media_sizes: number;
  isMaxStorage: boolean;
  publicKey: string;
};

export const UserContext = createContext<BaseUserType | undefined>(undefined);

export const useUserContext = (): BaseUserType => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUserContext phải được sử dụng bên trong UserProvider");
  }
  return context;
};
