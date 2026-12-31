import { NextResponse } from "next/server";
import { getStoredBrands } from "@/lib/brandsStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const brands = await getStoredBrands();
  return NextResponse.json(
    { success: true, total: brands.length, brands },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}
