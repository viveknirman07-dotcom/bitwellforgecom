import * as React from 'npm:react@18.3.1'
import { renderAsync } from 'npm:@react-email/components@0.0.22'
import { BrandHeader, LIGHT_BRAND_URL, DARK_BRAND_URL } from './email-brand.tsx'
import { SignupEmail } from './email-templates/signup.tsx'
import { InviteEmail } from './email-templates/invite.tsx'
import { MagicLinkEmail } from './email-templates/magic-link.tsx'
import { RecoveryEmail } from './email-templates/recovery.tsx'
import { EmailChangeEmail } from './email-templates/email-change.tsx'
import { ReauthenticationEmail } from './email-templates/reauthentication.tsx'
import { TEMPLATES } from './transactional-email-templates/registry.ts'

function check(ok: boolean, message: string) { if (!ok) throw new Error(message) }
const props = { siteName: 'BitwellForge', siteUrl: 'https://www.bitwellforge.com', recipient: 'candidate@example.com', confirmationUrl: 'https://www.bitwellforge.com/account?test=1', oldEmail: 'old@example.com', email: 'new@example.com', newEmail: 'new@example.com', token: '123456' }
const emails = [SignupEmail, InviteEmail, MagicLinkEmail, RecoveryEmail, EmailChangeEmail, ReauthenticationEmail, ...Object.values(TEMPLATES).map(t => t.component)]

Deno.test('All email templates safely escape supplied names and render plain text', async () => {
  await Deno.mkdir('/tmp/browser/email-branding', { recursive: true })
  for (const [i, component] of emails.entries()) {
    const safe = { ...props, name: '<script>alert(1)</script>', roleTitle: '<script>alert(1)</script>', email: 'candidate@example.com', summary: '<script>alert(1)</script>', reference: 'abc123' }
    const html = await renderAsync(React.createElement(component, safe))
    check(!html.includes('<script>'), `Email ${i}: unsafe dynamic markup`)
    const text = await renderAsync(React.createElement(component, safe), { plainText: true })
    check(text.trim().length > 0, `Email ${i}: no plain text`)
    const preview = await renderAsync(React.createElement(component, { ...props, ...Object.values(TEMPLATES)[i - 6]?.previewData, name: i === 9 ? 'Vivek' : 'Alex Morgan', service: 'High-Ticket Revenue Systems', roleTitle: 'Revenue Architect', summary: 'Application details', reference: 'abc123' }))
    await Deno.writeTextFile(`/tmp/browser/email-branding/email-${i}.html`, preview)
  }
})

Deno.test('Audit actions retain the client token and verified presentation destinations', async () => {
  const token = 'client-token-123'
  const meetingUrl = 'https://meet.google.com/test-room-link'
  const calendarUrl = 'https://calendar.google.com/calendar/event?eid=test-event'
  const intake = await renderAsync(React.createElement(TEMPLATES['audit-payment-confirmed'].component, { token }))
  check(intake.includes(`href="https://www.bitwellforge.com/audit/intake?t=${token}"`), 'Intake action lost the client token')
  const meeting = await renderAsync(React.createElement(TEMPLATES['audit-presentation-confirmed'].component, { meetingUrl, calendarUrl }))
  check(meeting.includes(`href="${meetingUrl}"`), 'Presentation action changed the supplied meeting link')
  check(meeting.includes(`href="${calendarUrl}"`), 'Calendar action changed the supplied event link')
})

Deno.test('Purchase receipt preserves payment values and handles a missing recipient name', async () => {
  const text = await renderAsync(React.createElement(TEMPLATES.purchase_confirmation.component, { currency: 'USD', amount: '299.00', orderId: '12345678-abcd' }), { plainText: true })
  check(text.includes('USD 299.00'), 'Receipt changed the supplied payment value')
  check(!text.includes('undefined') && !text.includes('null'), 'Missing recipient information leaked into the receipt')
})
