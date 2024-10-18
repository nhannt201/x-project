'use server'

import { getPaymentOrder } from "@/services/paymentServices"
import PaymentDetailPage from "@/ui/Home/History/PaymentDetail"
import PaymentDetailSkeleton from "@/ui/Home/History/PaymentDetailSkeleton"
import { Suspense } from "react"

const fectPayment = async (historyId: string) => {
    const response = await getPaymentOrder(historyId)
    return response
}

async function PaymentDetail({ params }: { params: { historyId: string } }) {
    const { historyId } = params
    const paymentData = await fectPayment(historyId)
    return <Suspense fallback={<PaymentDetailSkeleton />}>
        <PaymentDetailPage payment={paymentData.data} />
    </Suspense>
}

export default PaymentDetail