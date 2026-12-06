import { NextRequest, NextResponse } from "next/server";
import { BASE_URL } from "@/services/config";
import { getAccessToken } from "@/services/utils/helpers/getMyToken";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ type: string; id: string }> },
) {
  const token = await getAccessToken();
  if (!token) return new NextResponse("Unauthorized", { status: 401 });

  const { type, id } = await params;
  const segment = type === "purchase" ? "purchases" : "sales";
  const lang = req.nextUrl.searchParams.get("lang") === "en" ? "en" : "ar";

  const res = await fetch(`${BASE_URL}/${segment}/${id}/pdf?lang=${lang}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: "PDF export failed" }));
    return NextResponse.json(body, { status: res.status });
  }

  return new NextResponse(res.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        res.headers.get("content-disposition") ?? `attachment; filename="invoice-${id}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
