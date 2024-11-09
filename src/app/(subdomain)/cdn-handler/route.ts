import { redirect } from "next/navigation";

export async function GET() {
  return redirect(process.env.UYU_URL!);
}
