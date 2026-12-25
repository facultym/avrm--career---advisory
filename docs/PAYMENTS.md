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
   Note each plan id (`plan_...`).
5. **Settings → API keys → Generate key**. Note the Key Id (`rzp_test_...`) and the Key Secret. The Key Secret must stay private: it goes only into Supabase secrets in step 3.
6. **Settings → Webhooks → Add new webhook**:
   - URL: `https://<your-project>.supabase.co/functions/v1/razorpay-webhook`
   - Secret: any long random text. Note it.
   - Events: every `subscription.*` event.

## 2. Supabase (owner)

1. Create a project at supabase.com in the **Mumbai (ap-south-1)** region.
2. **SQL editor**: run `supabase/migrations/0001_accounts_and_subscriptions.sql` from this repository.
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

Leave `payments.paywall` as `false` for now. Merge to `main`; the site updates in a few minutes.

## 5. Test, then go live

1. On provenpath.co.in, sign up with a real email and confirm it.
2. On the pricing page, subscribe using a Razorpay test card or test UPI id from Razorpay's test-mode docs.
3. Check that the account page shows the plan. Check that the Supabase `subscriptions` table shows `active`. Check that the Razorpay dashboard shows the subscription and its webhook deliveries as successful.
4. Cancel from the account page. Check that the status becomes cancelled, with access until the period end.
5. Repeat steps 1 to 4 of Razorpay with **Live mode** keys, live plans and a live webhook. Update the Supabase secrets and redeploy.
6. Set `payments.paywall: true` and `payments.showPricing: true` in `js/config.js`. From then on, lessons after the first `freeLessons` need a subscription.

## What each function does

| Function | Called by | Does |
|---|---|---|
| `create-subscription` | Pricing page | Creates a Razorpay subscription for the signed-in learner and returns its id for Checkout |
| `verify-payment` | Checkout success | Checks Razorpay's signature on the payment and unlocks access at once |
| `razorpay-webhook` | Razorpay | Keeps status and paid-up date current on renewals, failed payments (`halted`), cancellations and completions. Each event is processed once. |
| `cancel-subscription` | Account page | Cancels at the end of the paid period |
| `delete-account` | Account page | Stops any subscription immediately, then deletes the account and its data (DPDP Act) |

Learners can read their own subscription rows but cannot change them. Only these functions can write them.
