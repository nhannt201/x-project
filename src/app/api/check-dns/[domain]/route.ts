// app/api/check-dns/[domain]/route.ts

import { NextRequest, NextResponse } from "next/server";
import dns from "dns";
import { promisify } from "util";

const resolveTxt = promisify(dns.resolveTxt);
const resolveCname = promisify(dns.resolveCname);

export async function GET(
  request: NextRequest,
  { params }: { params: { domain: string } },
) {
  const { domain } = await params;

  if (!domain || typeof domain !== "string") {
    return NextResponse.json(
      { error: "Domain is required and must be a string." },
      { status: 400 },
    );
  }

  try {
    const [txtRecords, cnameRecords] = await Promise.all([
      resolveTxt(domain).catch(() => []),
      resolveCname(domain).catch(() => []),
    ]);

    const hasTXT = txtRecords.length > 0;
    const hasCNAME = cnameRecords.length > 0;

    return NextResponse.json({ hasTXT, cnameRecords });
  } catch (error) {
    console.error("Error checking DNS records:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
