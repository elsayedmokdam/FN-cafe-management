import { NextRequest, NextResponse } from "next/server";
import { BASE_URL } from "@/services/config";
import { getAccessToken } from "@/services/utils/helpers/getMyToken";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const isPublic = req.nextUrl.searchParams.get("public") === "1";

  const headers: Record<string, string> = {};
  if (!isPublic) {
    const token = await getAccessToken();
    if (!token) return new NextResponse("Unauthorized", { status: 401 });
    headers.Authorization = `Bearer ${token}`;
  }

  const endpoint = isPublic ? `/files/public/${id}` : `/files/${id}`;
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers,
    cache: isPublic ? "force-cache" : "no-store",
  });

  if (!res.ok) return new NextResponse("File not found", { status: res.status });

  return new NextResponse(res.body, {
    headers: {
      "Content-Type": res.headers.get("content-type") ?? "application/octet-stream",
      "Cache-Control": isPublic ? "public, max-age=86400" : "no-store",
    },
  });
}
