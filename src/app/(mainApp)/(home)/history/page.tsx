
import { getPaymentHistory } from "@/app/actions/paymentActions";
import { PaymentInvoice } from "@/types/payment";
import PaymentHistoryPage from "@/ui/Home/History/HistoryUI";

export const experimental_ppr = true


const fetchHistory = async () => {
    'use server';
    const historyData = await getPaymentHistory();
    return (historyData || []).map((his: PaymentInvoice) => ({
        "id": his.id,
        "documentId": his.documentId,
        "paymentId": his.paymentId,
        "amount": his.amount,
        "hasPaid": his.hasPaid,
        "createdAt": his.createdAt,
        "isCancelled": his.isCancelled,
        "types": his.types,
        "note": his.note
    }))
}

async function HistoryPage() {
    const history = await fetchHistory();
    return <PaymentHistoryPage history={history} />
}

export default HistoryPage