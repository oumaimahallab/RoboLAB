import { NextResponse } from "next/server";
import { getStoredBrands } from "@/lib/brandsStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const brands = await getStoredBrands();
  return NextResponse.json(
    { success: true, total: brands.length, brands },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
