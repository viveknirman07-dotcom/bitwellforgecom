import { sendTemplateEmail } from './transactional-email-templates/send-email.ts'
import { admin, logActivity } from './db.ts'
import { recordCommission } from './affiliate.ts'
import { AUDIT_SLUG, fulfillAudit } from './audit.ts'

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

/** Resolve only an existing, mailbox-verified identity for a legacy order. */
async function ensureUser(email: string) {
  const db = admin()
  const normalized = email.trim().toLowerCase()

  for (let page = 1; page <= 50; page++) {
    const { data: list, error } = await db.auth.admin.listUsers({ page, perPage: 200 })
    if (error) throw new Error('Unable to verify the buyer account')
    const match = list?.users?.find((u) => u.email?.toLowerCase() === normalized && u.email_confirmed_at)
    if (match) return { userId: match.id }
    if (!list?.users || list.users.length < 200) break
  }
  throw new Error('The buyer must verify their account before paid access can be assigned')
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
  if (userId) {
    const { data: authData } = await db.auth.admin.getUserById(userId)
    if (!authData.user?.email_confirmed_at || authData.user.email?.toLowerCase() !== String(order.email).toLowerCase()) {
      throw new Error('The order email does not match the verified buyer account')
    }
  } else {
    const res = await ensureUser(order.email)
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
