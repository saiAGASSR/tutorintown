# Parent portal release

## Pending launch blocker — WhatsApp OTP delivery

**Checked 16 December 2026.** The [production database](https://tutorintown.vercel.app/api/health) is connected. The [OTP status endpoint](https://tutorintown.vercel.app/api/otp/send) reports `channel: WhatsApp`, `forms: false` and `login: false`. Parents and tutors cannot receive live codes through the app yet.

- [ ] **Business owner** — Connect the Tutor In Town app and business portfolio in [Meta Developers](https://developers.facebook.com/apps/). Verify the sender, [register it if needed](https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/registration) and confirm it shows **Connected** in [WhatsApp Manager](https://business.facebook.com/latest/whatsapp_manager/).
- [ ] **Business owner** — Obtain the sender's Phone Number ID and a [system user token](https://developers.facebook.com/documentation/business-messaging/whatsapp/access-tokens) with access to the app and relevant accounts, including `whatsapp_business_messaging`. Keep the token out of chat, source control and screenshots.
- [ ] **Business owner** — Obtain approval for an [Authentication template](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/authentication-templates/authentication-templates) with a Copy code button. Match the app’s ten-minute expiry if showing a time limit.
- [ ] **Release owner** — Save the settings below in [Vercel Production](https://vercel.com/saiagassrs-projects/tutorintown/settings/environment-variables) and [redeploy](https://vercel.com/saiagassrs-projects/tutorintown/deployments).
- [ ] **QA** — Confirm both status flags are true. Then receive and verify a real code on an authorized Indian WhatsApp number in [Find a Tutor](https://tutorintown.vercel.app/find-a-tutor), [Become a Tutor](https://tutorintown.vercel.app/become-a-tutor) and [Parent login](https://tutorintown.vercel.app/parent). Use an existing parent for login. Check resend and expiry. Record the test date and outcome without saving any codes.

| Production variable | Required value |
|---|---|
| `OTP_PROVIDER` | `whatsapp_cloud` |
| `WHATSAPP_PHONE_NUMBER_ID` | Numeric sender ID from Meta API Setup |
| `WHATSAPP_ACCESS_TOKEN` | System user token, marked Sensitive |
| `WHATSAPP_OTP_TEMPLATE_NAME` | Approved name, default `otp_verification` |
| `WHATSAPP_OTP_TEMPLATE_LANG` | Approved language code, default `en_US` |
| `WHATSAPP_OTP_INCLUDE_COPY_BUTTON` | `true` |

Keep demo codes disabled. Close this item only after all three live flows pass. A successful configuration check alone cannot establish delivery.

The portal lives at `/parent`. The initial release supports mobile login, private request tracking, tutor sharing, visit confirmations and replacement requests. Sign-in lasts eight hours. A new login code is required after logout or expiry. The original enquiry code cannot sign in a parent.

## Prepare a deployment

1. Confirm the target database, back it up and restore a copy in staging. On an existing installation, review and apply [the additive SQL update](../prisma/updates/parent-portal.sql) once before deploying. A fresh test database can use the full Prisma schema instead. Do not run both on the same database. Leave the new fields in place if you revert the app.
2. Build with `npm run build` to regenerate Prisma Client. Check `/api/health` and test an existing account. A passing health check confirms the query can read the portal schema. It does not verify backups or external services.
3. Load the deployment environment and run `npm run check:launch`. This checks configuration without revealing values or sending messages. For Twilio, set a distinct `TWILIO_PARENT_LOGIN_SERVICE_SID` alongside the existing registration service. For WhatsApp, verify the approved template. Keep development previews and test databases isolated from real families.
4. Configure durable private storage and confirm that a staff reviewer can view a test upload after redeployment. The app refuses temporary document storage on Vercel. Test anonymous access, revocation and recovery from backup.
5. Use `PUBLIC_TUTOR_REFERENCES` only for records cleared for public display. Set `APPROVED_TUITION_FEES` to approved public prices with units and `APPROVED_REFUND_TERMS` to the complete policy including amounts, deductions, timing and method. Verify the business mailbox receives enquiries and the counselor receives staff alerts.
6. Check SMS or WhatsApp on real devices, test the form on slow connections, review canonical URLs and submit the production sitemap after deployment.

## Counselor workflow

- Open a lead and review the tutor’s ID, qualification and phone verification. Share only after review. Internal shortlists stay private.
- Change the match to **Shared w/ Parent**. Enter a written quote and optional demo time in India Standard Time. Only enable the photo checkbox with the tutor’s documented permission. The portal serves verified image files through a private route. Withdraw permission before changing the profile image.
- Publish the details. Ask the parent to sign in and confirm the visitor and time before disclosing a home address. Saving an edited quote or visit resets confirmation. The visit confirmation does not record payment or acceptance of a contract.
- Review replacement requests in **Placements**. Contact the family and update the status. The app records a request for staff review. It does not issue automatic refunds.
- For changed or reassigned numbers, verify ownership independently before transferring access. Revoke the old parent’s sessions and resolve duplicate records first. Account recovery remains a staff procedure.

