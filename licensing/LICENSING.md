# Managing subscriptions (for Halima only)

Each client's coach desk checks its licence with **your** licence server: a small free Supabase project that only you control.

## One-time setup (10 minutes)

1. On **supabase.com**, signed in with **your own** account, create a project called `halima-licences`.
2. **SQL Editor → New query**: paste `license-server.sql` and tap **Run**.
3. **Project Settings → API Keys**: copy the **Project URL** and the **Publishable key**. These go into every client's `config.js` under `LICENSE`.

## Adding a new client

1. **Table Editor → licenses → Insert row**, then fill in:
   - `id`: a secret licence ID, e.g. `coachali-7k2f9q` (name plus random letters, so nobody can guess it)
   - `club`: the club's name
   - `trial_ends`: the setup date plus 3 months, e.g. `2027-03-22`
   - `fee`: what the client sees, e.g. `KES 1,500 per month`
   - `pay_to`: how to pay you, e.g. `M-Pesa 07xx xxx xxx (Halima Said)`
   - `note`: anything private for you (never shown)
2. In that client's `config.js`, fill in `LICENSE`: `ID` = the licence ID, and `URL` and `KEY` = your licence project's values.

## When a client pays

Open their row and set `paid_until` to the last day the payment covers (e.g. one month after their current end date). Tap **Save**. When the coach taps **Check again**, the app unlocks; otherwise it updates within a few hours.

## What the client sees

| When | What happens |
|---|---|
| Trial, more than 14 days left | Nothing |
| Last 14 days of trial or paid period | Blue banner: days left, the fee and how to pay |
| Up to 7 days late | Red banner: "Subscription due… locks in N days" |
| More than 7 days late | Coach desk locks. Still available: **Download my data**, **Sign out** and **Check again** |
| No licence row, or ID left empty | Red banner: "Licence not activated" (no lock) |
| Licence server unreachable | App keeps working normally |

The sign-up page for parents never locks, so families are never affected.

**Good to know:** the check runs in the browser, so a technical person could remove it. That would break the licence agreement, which is your legal protection. Keep your signed licence agreement with each client.
