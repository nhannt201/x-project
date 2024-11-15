import UpgradeUI from "@/ui/Home/PlanUpgrade/UpgradeUI";
import { getPlans } from "@/services/planUpgradeServices";

async function UpgradePage() {
  const planData = await getPlans();
  const { data: servicePackages } = planData;
  return <UpgradeUI servicePackages={servicePackages} />;
}

export default UpgradePage;
