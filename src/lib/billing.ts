import { NextResponse } from 'next/server'
import { BILLING_ENABLED } from '@/lib/features'

export const BILLING_UNAVAILABLE_MESSAGE = 'Billing is not yet available.'

/**
 * Guard for any route that would reach Stripe. Returns a 503 response while
 * BILLING_ENABLED is false, or null when the route may proceed:
 *
 *   const off = billingDisabledResponse(); if (off) return off
 */
export function billingDisabledResponse(): NextResponse | null {
  if (BILLING_ENABLED) return null
  return NextResponse.json({ error: BILLING_UNAVAILABLE_MESSAGE }, { status: 503 })
}
