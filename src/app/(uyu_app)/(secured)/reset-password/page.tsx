import ResetPasswordForm from "@/ui/Secured/ResetPasswordForm";
import { redirect } from "next/navigation";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ code: string | undefined }>;
}) {
  const { code } = await searchParams;

  if (!code) {
    redirect("/forgot-password");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary-light">
      <ResetPasswordForm />
    </div>
  );
}
