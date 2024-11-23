import { PlanUpgradeResponse } from "@/types/user";

export interface HeaderHomeProps {
  id: number;
  email: string;
  balance: number;
  name: string;
  plan_upgrade: PlanUpgradeResponse;
  expiration_date: string | null;
  start_plan_date: string | null;
  total_media_sizes: number;
  publicKey: string;
}
