import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

const BACKEND_URL = "http://localhost:8001";

// GET product
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const product_id = searchParams.get("product_id");

    if (!product_id) {
      return NextResponse.json(
        { success: false, error: "product_id is required" },
        { status: 400 }
      );
    }

    const response = await axios.get(
      `${BACKEND_URL}/api/web/v1/product?product_id=${product_id}`
    );

    return NextResponse.json(response.data);
  } catch (error: any) {
    console.error("Error fetching product:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.response?.data?.message || "Failed to fetch product",
      },
      { status: error.response?.status || 500 }
    );
  }
}

// POST create product
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const response = await axios.post(
      `${BACKEND_URL}/api/web/v1/product`,
      body
    );

    return NextResponse.json(response.data);
  } catch (error: any) {
    console.error("Error creating product:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.response?.data?.message || "Failed to create product",
      },
      { status: error.response?.status || 500 }
    );
  }
}

// PUT update product
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    const response = await axios.put(`${BACKEND_URL}/api/web/v1/product`, body);

    return NextResponse.json(response.data);
  } catch (error: any) {
    console.error("Error updating product:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.response?.data?.message || "Failed to update product",
      },
      { status: error.response?.status || 500 }
    );
  }
}
