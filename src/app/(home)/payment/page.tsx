import { getPaymentConfig } from "@/services/paymentServices";
import { PaymentConfig } from "@/types/payment";
import RechargePage from "@/ui/Home/Payment/RechargePage"

const fetchConfig = async () => {
    "use server";

    const config = await getPaymentConfig();
    return config.data;
};


async function Payment() {

    const config: PaymentConfig = await fetchConfig();

    return <RechargePage config={config} />
}

export default Payment