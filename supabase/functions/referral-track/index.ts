import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@3.23.8'
import { admin, clientIp, rateLimit } from '../_shared/db.ts'
import { hashIp, resolveAffiliateByCode, verifyAttribution } from '../_shared/affiliate.ts'

const TrackSchema = z.object({
  action: z.literal('track').optional(),
  code: z.string().trim().min(3).max(24),
  landing_path: z.string().trim().max(300).optional(),
  referer: z.string().trim().max(300).optional(),
})

/**
 * Validation at checkout. Either side of the attribution is optional: a code
 * alone, a link alone, or both together are all acceptable. The buyer email is
 * required so the benefit rolled here is the same one charged later.
 */
const ValidateSchema = z
  .object({
    action: z.literal('validate'),
    ref: z.string().trim().min(3).max(24).optional(),
    code: z.string().trim().min(1).max(24).optional(),
    currency: z.string().trim().length(3).optional(),
    email: z.string().trim().email().max(255),
  })
  .refine((v) => Boolean(v.ref || v.code), { message: 'code_required' })


const json = (payload: unknown, status = 200) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  try {
    const ip = clientIp(req)
    const body = await req.json()

    /* ---------- Code validation at checkout ---------- */
    if (body?.action === 'validate') {
      if (!(await rateLimit('referral-validate', ip, 30, 3600))) {
        return json({ valid: false, message: 'Too many attempts. Please try again shortly.' }, 429)
      }
      const parsed = ValidateSchema.safeParse(body)
      if (!parsed.success) {
        return json({ valid: false, message: 'Enter a valid affiliate code and email address.' })
      }

      // Only the typed code is checked here. Stored customer attributions are never read
      // from this public endpoint; they are applied server-side when a paid order is created.
      const affiliate = parsed.data.code ? await resolveAffiliateByCode(parsed.data.code) : null
      if (!affiliate || affiliate.status !== 'active') {
        return json({ valid: false, code: 'code_invalid', message: 'That affiliate code is not valid.' })
      }
      return json({ valid: true, code: affiliate.code })
    }

    /* ---------- Referral link click ---------- */
    if (!(await rateLimit('referral-track', ip, 60, 3600))) return json({ ok: true })

    const parsed = TrackSchema.safeParse(body)
    if (!parsed.success) return json({ valid: false })

    const result = await verifyAttribution(parsed.data.code, parsed.data.code)
    if (!result.ok || !result.affiliate) return json({ valid: false })

    await admin().from('referral_clicks').insert({
      affiliate_id: result.affiliate.id,
      code: result.affiliate.code,
      event: 'click',
      landing_path: parsed.data.landing_path ?? null,
      referer: parsed.data.referer ?? null,
      ip_hash: await hashIp(ip),
      user_agent: req.headers.get('user-agent'),
    })

    return json({ valid: true, code: result.affiliate.code })
  } catch (e) {
    console.error('referral-track', e)
    return json({ valid: false })
  }
})
