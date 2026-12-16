# Parent portal release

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

