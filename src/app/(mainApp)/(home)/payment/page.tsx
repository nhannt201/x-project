import { checkUserInfo } from "@/app/actions/usersActions";
import { getPaymentConfig } from "@/services/paymentServices";
import { PaymentConfig } from "@/types/payment";
import RechargePage from "@/ui/Home/Payment/RechargePage"
import { redirect } from "next/navigation";

export const experimental_ppr = true


const fetchConfig = async () => {
    "use server";

    const config = await getPaymentConfig();
    return config.data;
};

const fetchUserInfoValidate = async () => {
    "use server";
    return checkUserInfo()
}


async function Payment() {
    const config: PaymentConfig = await fetchConfig();

    const hasUserInfo: boolean = await fetchUserInfoValidate()

    if (!hasUserInfo) {
        redirect('/account?nextAction=payment')
    }

    return <RechargePage config={config} />
}

export default Payment