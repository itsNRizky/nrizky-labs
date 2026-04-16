import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.EVENT_LOG_API_URL;
const API_KEY = process.env.EVENT_LOG_API_KEY;

export async function POST(request: NextRequest) {
  if (!API_URL || !API_KEY) {
    return NextResponse.json(
      { error: { code: 'CONFIG_ERROR', message: 'Service not configured' } },
      { status: 503 },
    );
  }

  const body = await request.json();

  const response = await fetch(`${API_URL}/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
    },
    body: JSON.stringify(body),
  });

  console.log(body);

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}

export async function GET(request: NextRequest) {
  if (!API_URL || !API_KEY) {
    return NextResponse.json(
      { error: { code: 'CONFIG_ERROR', message: 'Service not configured' } },
      { status: 503 },
    );
  }

  const { searchParams } = request.nextUrl;
  const url = new URL('/events', API_URL);
  searchParams.forEach((value, key) => url.searchParams.set(key, value));

  const response = await fetch(url.toString(), {
    headers: { 'X-API-KEY': API_KEY },
  });

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
