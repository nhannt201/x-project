// src/app/api/check-subdomain/[subdomain]/route.ts

import { getProjects } from "@/services/projectService";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import isEmpty from "lodash/isEmpty";

// Handler cho phương thức GET
export async function GET(
  request: NextRequest,
  { params }: { params: { subdomain: string } }
) {
  const { subdomain } = params;

  const projects = await getProjects({
    filters: {
      subdomain: {
        $eq: subdomain,
      },
    },
  });

  const exists = !isEmpty(projects.data);

  return NextResponse.json({ exists, subdomain });
}

// Handler cho phương thức POST (nếu cần thiết)
// export async function POST(
//   request: NextRequest,
//   { params }: { params: { subdomain: string } }
// ) {
//   const { subdomain } = params;
//   const body = await request.json();

//   // Xử lý thêm subdomain mới hoặc các logic khác
//   // Đây chỉ là ví dụ đơn giản
//   validSubdomains.push(subdomain);

//   return NextResponse.json({
//     message: `Subdomain ${subdomain} đã được thêm thành công!`,
//   });
// }
