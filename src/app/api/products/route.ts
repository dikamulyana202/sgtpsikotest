import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = searchParams.get("page") || "1";
    const limit = searchParams.get("limit") || "10";
    const search = searchParams.get("search") || "";

    // kalkulasi offset
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = new URLSearchParams({
      page,
      limit,
      offset: offset.toString(),
      ...(search && { search }),
    });

    const response = await axios.get(
      `http://localhost:8001/api/web/v1/products?${params.toString()}`
    );

    return NextResponse.json(response.data);
  } catch (error: any) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.response?.data?.message || "Failed fetch data products",
      },
      { status: error.response?.status || 500 }
    );
  }
}
