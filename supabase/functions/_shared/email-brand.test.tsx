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
