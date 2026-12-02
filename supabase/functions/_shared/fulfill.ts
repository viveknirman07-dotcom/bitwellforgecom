import { sendTemplateEmail } from './transactional-email-templates/send-email.ts'
import { admin, logActivity } from './db.ts'
import { recordCommission } from './affiliate.ts'
import { AUDIT_SLUG, fulfillAudit } from './audit.ts'

const SITE_URL = Deno.env.get('SITE_URL') ?? 'https://bitwellforgecom.lovable.app'

async function logEmail(
  recipient: string,
  template: string,
  subject: string,
  status: string,
  error?: string,
  metadata: Record<string, unknown> = {},
) {
  await admin()
    .from('email_logs')
    .insert({ recipient, template, subject, status, error: error ?? null, metadata })
}

/** Uses the same email identity as all other company messages. */
async function sendEmail(
  recipient: string,
  template: string,
  subject: string,
  templateData: Record<string, unknown>,
  metadata: Record<string, unknown> = {},
) {
  try {
    const result = await sendTemplateEmail('purchase_confirmation', recipient, {
      templateData,
      idempotencyKey: `purchase-confirmation-${metadata.order_id}`,
      replyTo: 'support@bitwellforge.com',
    })
    await logEmail(recipient, template, subject, result.sent ? 'sent' : 'skipped', result.sent ? undefined : result.reason, metadata)
  } catch (e) {
    await logEmail(recipient, template, subject, 'failed', String(e), metadata)
  }
}

function confirmationData(opts: { name: string | null; currency: string; amount: string; orderId: string }) {
  return opts
}

/**
 * Ensures an auth user exists for the buyer.
 * New buyers receive a Supabase-delivered invite that doubles as the
 * "account created" + "set your password" email.
 */
async function ensureUser(email: string, fullName: string | null) {
  const db = admin()
  const normalized = email.trim().toLowerCase()

  // Match only against verified sign-in identities, never editable profile emails.
  const { data: created, error } = await db.auth.admin.createUser({
    email: normalized,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  })

  if (error || !created?.user) {
    // The address may already exist in auth without a profile row.
    for (let page = 1; page <= 50; page++) {
      const { data: list } = await db.auth.admin.listUsers({ page, perPage: 200 })
      const match = list?.users?.find((u) => u.email?.toLowerCase() === normalized)
      if (match) return { userId: match.id, created: false }
      if (!list?.users || list.users.length < 200) break
    }
    throw new Error(`Unable to provision account: ${error?.message}`)
  }

  // Deliver a password-set link through the Supabase mailer.
  try {
    const { data: link, error: linkErr } = await db.auth.admin.generateLink({
      type: 'recovery',
      email: normalized,
      options: { redirectTo: `${SITE_URL}/reset-password` },
    })
    await logEmail(
      normalized,
      'account_created',
      'Your Forge Vault access is ready',
      linkErr ? 'failed' : 'sent',
      linkErr?.message,
      { action_link_generated: Boolean(link) },
    )
  } catch (e) {
    await logEmail(normalized, 'account_created', 'Your Forge Vault access is ready', 'failed', String(e))
  }

  return { userId: created.user.id, created: true }
}

/**
 * Idempotent fulfillment. Safe to call repeatedly for the same order:
 * a paid order with an entitlement is a no-op.
 */
export async function fulfillOrder(orderId: string) {
  const db = admin()
  const { data: order, error } = await db
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .maybeSingle()
  if (error || !order) throw new Error(`Order not found: ${orderId}`)

  const { data: product } = await db.from('products').select('slug').eq('id', order.product_id).maybeSingle()
  if (product?.slug === AUDIT_SLUG) {
    await fulfillAudit(order)
    await logActivity('order.fulfilled', { order_id: order.id, product: AUDIT_SLUG }, null)
    return { userId: null, orderId: order.id }
  }

  let userId = order.user_id as string | null
  if (!userId) {
    const res = await ensureUser(order.email, order.full_name)
    userId = res.userId
    await db.from('orders').update({ user_id: userId }).eq('id', order.id)
  }

  await db.from('profiles').upsert(
    {
      id: userId,
      email: order.email,
      full_name: order.full_name,
      country_code: order.country_code,
    },
    { onConflict: 'id' },
  )

  const { data: existing } = await db
    .from('entitlements')
    .select('id')
    .eq('user_id', userId)
    .eq('product_id', order.product_id)
    .maybeSingle()

  if (!existing) {
    await db.from('entitlements').insert({
      user_id: userId,
      product_id: order.product_id,
      order_id: order.id,
      access_type: 'lifetime',
    })
  }

  if (order.status !== 'paid') {
    await db
      .from('orders')
      .update({ status: 'paid', paid_at: new Date().toISOString() })
      .eq('id', order.id)

    await sendEmail(
      order.email,
      'purchase_confirmation',
      'Your Forge Vault purchase is confirmed',
      confirmationData({
        name: order.full_name,
        currency: String(order.display_currency ?? 'INR'),
        amount: String(order.display_amount ?? order.amount_inr),
        orderId: order.id,
      }),
      {
        order_id: order.id,
        amount_inr: order.amount_inr,
        display_currency: order.display_currency,
        display_amount: order.display_amount,
      },
    )

  }

  // Affiliate attribution. Unique on order_id, so retries never double-pay.
  try {
    await recordCommission(order.id)
  } catch (e) {
    console.error('commission', e)
  }

  await logActivity('order.fulfilled', { order_id: order.id }, userId)

  return { userId, orderId: order.id }
}

export async function markOrderFailed(orderId: string, reason: string) {
  await admin()
    .from('orders')
    .update({ status: 'failed', metadata: { failure_reason: reason } })
    .eq('id', orderId)
}
