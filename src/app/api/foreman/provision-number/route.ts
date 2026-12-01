import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { hasForemanAccess } from '@/lib/subscription'
import { BILLING_ENABLED } from '@/lib/features'
import { provisionForemanNumber } from '@/lib/foreman/provision'

export async function POST() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const hasAccess = await hasForemanAccess(user.id)
  if (!hasAccess) {
    return NextResponse.json({ error: 'Foreman access required.' }, { status: 403 })
  }

  // While billing is off, hasForemanAccess() is true for every account. This
  // route BUYS a real Twilio number, so it additionally requires the Foreman
  // add-on to have been switched on for the account.
  if (!BILLING_ENABLED) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('foreman_addon_active')
      .eq('id', user.id)
      .single()
    if (!profile?.foreman_addon_active) {
      return NextResponse.json({ error: 'Foreman access required.' }, { status: 403 })
    }
  }

  const result = await provisionForemanNumber(user.id)

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 503 })
  }

  return NextResponse.json({
    phone_number:          result.phone_number,
    vapi_phone_number_id:  result.vapi_phone_number_id,
    already_provisioned:   result.already_provisioned ?? false,
  })
}
