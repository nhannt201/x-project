import { getPaymentOrder } from "@/services/paymentServices";
import PaymentDetailPage from "@/ui/Home/History/PaymentDetail";
import PaymentDetailSkeleton from "@/ui/Home/History/PaymentDetailSkeleton";
import { Suspense } from "react";

// export const experimental_ppr = true;

const fetchPayment = async (historyId: string) => {
  return await getPaymentOrder(historyId);
};

async function PaymentDetail({
  params,
}: {
  params: Promise<{ historyId: string }>;
}) {
  const { historyId } = await params;
  const paymentData = await fetchPayment(historyId);
  return (
    <Suspense fallback={<PaymentDetailSkeleton />}>
      <PaymentDetailPage payment={paymentData.data} />
    </Suspense>
  );
}

export default PaymentDetail;
