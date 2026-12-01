import { redirect } from 'next/navigation'
import { BILLING_ENABLED } from '@/lib/features'
import { createClient } from '@/lib/supabase/server'
import AppNav from '@/components/layout/AppNav'
import ModuleSelectClient from '@/components/billing/ModuleSelectClient'

export const metadata = { title: 'Choose Your Modules' }

export default async function BillingSelectPage({
  searchParams,
}: {
  searchParams?: Promise<{ plan?: string; promo?: string }>
}) {
  // BILLING_ENABLED = false: no billing UI. Send anyone who lands here home.
  if (!BILLING_ENABLED) redirect('/dashboard')

  const sp    = searchParams ? await searchParams : {}
  const plan  = sp?.plan
  const promo = sp?.promo ?? null

  if (plan !== 'starter' && plan !== 'pro') redirect('/billing')

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, business_name, business_type')
    .eq('id', user.id)
    .single()

  if (!profile?.business_name) redirect('/onboarding')

  return (
    <div className="min-h-dvh bg-dark flex flex-col">
      <AppNav
        businessName={profile.business_name}
        businessType={profile.business_type ?? undefined}
      />
      <ModuleSelectClient plan={plan} promotionCodeId={promo} />
    </div>
  )
}
