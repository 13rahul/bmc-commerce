import { NextResponse } from 'next/server';
import { getRazorpayKeyId, razorpayConfigured } from '@/lib/razorpay';

export async function GET() {
  return NextResponse.json({
    enabled: razorpayConfigured(),
    keyId: razorpayConfigured() ? getRazorpayKeyId() : null,
  });
}
