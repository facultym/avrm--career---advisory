# Switching on accounts and subscription payments

ProvenPath works without any of this: accounts stay in each visitor's browser and the pricing page runs a demo checkout. These steps connect two services so that learners get real accounts that follow them across devices, and pay by subscription.

- **Supabase** keeps accounts, each learner's journey and their subscription status. It also runs the small server functions in `supabase/functions`.
- **Razorpay** takes the payments: recurring payments through UPI AutoPay or cards, following the RBI e-mandate rules. Learners approve the mandate once and get a notice before each charge.

Only the account owner can do steps 1 and 2, because they need KYC, bank details and sign-ins. Once you have done them and sent the values in step 4 (never the secret keys), the remaining steps can be done for you.

## 1. Razorpay (owner)

1. Sign up at razorpay.com as AVRM Career Advisory and complete activation (KYC). This needs the business PAN, a bank account and address proof.
2. Ask Razorpay support to enable **Subscriptions** on the account, if it is not on already.
3. Start in **Test mode** (toggle at the top of the dashboard).
4. **Subscriptions → Plans → Create plan**, once per paid option. Wait until the prices and pricing model are final: the site currently shows placeholder monthly and yearly plans. For example:
   - Monthly: billing every 1 month, amount as on the pricing page (example ₹499).
   - Yearly: billing every 12 months (example ₹3,999).
   The amount must be the full total including GST, exactly as the pricing page shows it. Checkout is refused if the two differ.
   Note each plan id (`plan_...`).
5. **Settings → API keys → Generate key**. Note the Key Id (`rzp_test_...`) and the Key Secret. The Key Secret must stay private: it goes only into Supabase secrets in step 3.
6. **Settings → Webhooks → Add new webhook**:
   - URL: `https://<your-project>.supabase.co/functions/v1/razorpay-webhook`
   - Secret: any long random text. Note it.
   - Events: every `subscription.*` event.

## 2. Supabase (owner)

1. Create a project at supabase.com in the **Mumbai (ap-south-1)** region.
2. **SQL editor**: run `supabase/migrations/0001_accounts_and_subscriptions.sql`, `supabase/migrations/0002_gst_invoices.sql` and `supabase/migrations/0003_accounts_reports.sql`, in that order, from this repository.
3. **Authentication → URL configuration**: Site URL `https://provenpath.co.in`. Add `https://www.provenpath.co.in` to the redirect URLs.
4. **Authentication → Emails**: optionally change the sender name to ProvenPath.
5. **Project settings → API keys**: note the Project URL and the **publishable** key (`sb_publishable_...`). Older projects show a legacy `anon` key instead, which works the same way. Never copy the **secret** key (`sb_secret_...`) or the legacy `service_role` key anywhere: the server functions get it from Supabase automatically.

## 3. Deploy the server functions

GitHub deploys them automatically (`.github/workflows/deploy-functions.yml`), so nobody needs the Supabase CLI. The owner does this once:

1. **Supabase → your avatar (top right) → Account preferences → Access Tokens → Generate new token.** Name it "GitHub deploy" and copy it.
2. **GitHub → this repository → Settings → Secrets and variables → Actions.**
   - **Secrets** tab → New repository secret: `SUPABASE_ACCESS_TOKEN` = the token.
   - **Variables** tab → New repository variable: `SUPABASE_PROJECT_REF` = the id in the project URL (`https://<this part>.supabase.co`). Also add `RAZORPAY_KEY_ID`, `RAZORPAY_PLAN_MONTHLY` and `RAZORPAY_PLAN_ANNUAL` once they exist. None of these are secret.
3. **Supabase → Edge Functions → Secrets.** Add `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET`. These two are never put in GitHub or chat.

From then on every change to `supabase/functions` is deployed by GitHub, and the run can also be started by hand from the repository's **Actions** tab. Each function checks the signed-in learner itself (and the webhook checks Razorpay's signature), so Supabase's built-in JWT check is switched off: projects created since late 2025 use newer API keys that it does not accept.

With the CLI instead (version 3 or later):

```sh
supabase secrets set --remote=<project-ref> RAZORPAY_KEY_ID=rzp_test_... RAZORPAY_KEY_SECRET=... RAZORPAY_WEBHOOK_SECRET=... RAZORPAY_PLAN_MONTHLY=plan_... RAZORPAY_PLAN_ANNUAL=plan_... SITE_ORIGINS=https://provenpath.co.in,https://www.provenpath.co.in
supabase functions deploy --remote=<project-ref> --use-api --no-verify-jwt
```

## 4. Point the site at them

In `js/config.js` set:

- `supabaseUrl`: the Project URL
- `supabaseAnonKey`: the publishable key (or the legacy anon key). It is safe to publish.
- `payments.plans`: the prices shown on the site, matching the Razorpay plans
- `payments.gst`: the GST rate, and whether the prices already contain it (`"included"`) or it is added at checkout (`"added"`)

Leave `payments.paywall` as `false` for now. Merge to `main`; the site updates in a few minutes.

## 5. Test, then go live

1. On provenpath.co.in, sign up with a real email and confirm it.
2. On the pricing page, subscribe using a Razorpay test card or test UPI id from Razorpay's test-mode docs.
3. Check that the account page shows the plan. Check that the Supabase `subscriptions` table shows `active`. Check that the Razorpay dashboard shows the subscription and its webhook deliveries as successful.
4. Check that the invoice shows on the account page and on `invoices.html`, with CGST and SGST for a student in your own state and IGST for any other state.
5. Cancel from the account page. Check that the status becomes cancelled, with access until the period end.
6. Repeat steps 1 to 4 of Razorpay with **Live mode** keys, live plans and a live webhook. Update the Supabase secrets and redeploy.
7. Once testing is over, and before the first live payment, clear the test payments and invoices in the SQL editor so that real invoice numbers start at 0001. Never run this after a real payment:
   `truncate public.invoices, public.invoice_counters, public.payments;`
8. Set `payments.paywall: true` and `payments.showPricing: true` in `js/config.js`. From then on, lessons after the first `freeLessons` need a subscription.

## GST invoices

Every successful payment, first or renewal, gets its own numbered tax invoice. Students give their name and state before paying, find their invoices on the account page and can save each as a PDF. Razorpay's own invoices are not used because its API creates only non-GST invoices ([Razorpay FAQ](https://razorpay.com/docs/payments/invoices/faqs.md)).

To switch it on:

1. Sign up on the site, then make yourself an admin in the Supabase SQL editor:
   `insert into public.admins select id from auth.users where email = 'you@example.com';`
2. Open `invoices.html`, fill in the business details and tick **Create an invoice automatically for every payment**. These details are kept in the database. Do not put them in this public repository.
3. To email invoices, create an account at resend.com, verify the domain, and add two more secrets in Supabase → Edge Functions → Secrets: `RESEND_API_KEY` and `INVOICE_FROM` (for example `ProvenPath <invoices@provenpath.co.in>`). Without them, students still see invoices on their account page.

How it behaves:

- **Numbers** run `PP/2026-27/0001` upwards without gaps and restart each April. GST rules allow at most 16 characters.
- **Tax** is split out of the amount paid. A student in the seller's own state gets CGST and SGST, any other state gets IGST.
- **Issued invoices cannot be edited or deleted**, and they stay when a student deletes their account.
- **A payment that can't be invoiced** is listed on `invoices.html` with the reason and a button to try again. The student's access is not affected.
- **The month's invoices** download as a CSV file for the accountant.

## Reports for the owner

`reports.html` shows income, GST by type, unpaid invoices and bills, costs and profit for all of AVRM, with an Excel download for the accountant. Only people in the `admins` table can see any figures; the database itself refuses everyone else.

- **Student invoices** are read directly from the website's own invoices.
- **Everything else** comes from the accounts workbook. An admin loads the file on the page and it replaces that year's copy in the database. Rows for student invoices are skipped, so nothing counts twice.
- If a row is wrong, the page names the sheet and cell, and the earlier copy stays.
- The page reads the workbook by its sheet names and the headings on row 4. Changing one means changing `SHEETS` in `js/reports.js`.
- Never commit the workbook. This repository is public.

For the accountant to confirm before launch:

- SAC 999293 (commercial training and coaching) at 18%. The GST Council's [education flyer](https://www.gstcouncil.gov.in/sites/default/files/e-version-gst-flyers/GST_Education_Services.pdf) lists the code and the standard rate for training outside the exemption.
- Place of supply taken from the student's state. [CBIC circular 242/36/2024](https://www.gstcouncil.gov.in/sites/default/files/2025-01/circular-no-242-2024.pdf) requires the state on invoices for online services to unregistered customers, whatever the value.
- The invoice contents against [Rule 46](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule46_v1.00.html).

Not covered yet: credit notes for refunds, students outside India, and e-invoicing through the government portal (needed only above the notified turnover).

## What each function does

| Function | Called by | Does |
|---|---|---|
| `create-subscription` | Pricing page | Creates a Razorpay subscription for the signed-in learner and returns its id for Checkout |
| `verify-payment` | Checkout success | Checks Razorpay's signature on the payment and unlocks access at once |
| `razorpay-webhook` | Razorpay | Keeps status and paid-up date current on renewals, failed payments (`halted`), cancellations and completions. Each event is processed once. |
| `invoice-admin` | Invoices page | Creates a missing invoice, or emails one again. Admins only. |
| `cancel-subscription` | Account page | Cancels at the end of the paid period |
| `delete-account` | Account page | Stops any subscription immediately, then deletes the account and its data (DPDP Act). Payments and invoices stay as tax records. |

Learners can read their own subscription rows but cannot change them. Only these functions can write them.

The home page has a "What it costs" section that stays hidden until `payments.enabled` is true. Set `payments.homePrices` to true in `js/config.js` to show it earlier. It reads its prices from the plans there.

## The nightly students email

`.github/workflows/students-email.yml` runs every night just after midnight India time (GitHub can be up to an hour or so late) and reports on the day that has just ended. It calls the `students-email` function, which emails the full students list as an Excel file to handhold@provenpath.co.in. The address is fixed in the function, so a caller can't change it.

The top of the email shows net additions (students who joined, minus accounts deleted) for the day, the week from Monday and the month, and the total. Supabase keeps no record of a deleted account, so each run compares the accounts with a note from the run before, kept in the private storage bucket `private-reports` (ids and dates only). Accounts deleted before the first run can't be counted.

- It needs the Supabase secret `RESEND_API_KEY`. `INVOICE_FROM` is used as the sender if it is set.
- To send one now: GitHub → Actions → Email the students list → Run workflow.
- If `SUPABASE_ACCESS_TOKEN` is replaced, run the workflow "Deploy Supabase functions" once, so that both sides use the new key.
- GitHub switches a schedule off after 60 days without any change to the repository. Switch it on again on the same Actions page.
- This repository is public, so the workflow's log never shows names or how many students there are.

## The thank-you email

When a student registers, the next page they open asks the `welcome-email` function to thank them. It writes only to the signed-in student's own address, once (it notes `welcomed_at` on the account), and only for accounts made in the last seven days. It is sent from handhold@provenpath.co.in through the same `RESEND_API_KEY`. The wording is in `supabase/functions/_shared/welcome.ts`.

To thank students who registered before this existed, run GitHub → Actions → Thank students already registered. It skips anyone already thanked, the team and course creators, and sends at most 80 at a time, because Resend's smallest plan allows 100 emails a day. If its answer says `"more": true`, run it again the next day.

## The missing details email

Every detail is compulsory when a student registers. To ask earlier students for what is missing, run GitHub → Actions → Ask students for missing details. It writes once to each student with something missing (it notes `details_asked_at` on the account), at most 80 a run, and links to `details.html`, which shows only the missing fields. If its answer says `"more": true`, run it again the next day. The wording is in `supabase/functions/ask-details/index.ts`.
