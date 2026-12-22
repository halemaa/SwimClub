# SwimDesk: setting up the website (for Halima)

You do this once, in about 20 minutes. Everything runs on free plans.

## 1. The database (Supabase)

1. On **supabase.com**, signed in with your own account, create a project called `swimclub`. Choose a strong database password and the region nearest Kenya.
2. **SQL Editor → New query**: paste all of `setup.sql` and tap **Run**. It should say *Success*.
3. **Project Settings → API Keys**: copy the **Project URL** and the **Publishable key** into `config.js`.
4. **Authentication → URL Configuration**:
   - Set **Site URL** to `https://halemaa.github.io/SwimDesk/signin.html`
   - Add `https://halemaa.github.io/SwimDesk/**` under **Redirect URLs**

   This makes confirmation and password emails open the SwimDesk sign-in page.
5. **Authentication → Sign In / Providers → Email**: keep **Allow new users to sign up** **on**, because coaches and members create their own accounts.
   - Supabase's built-in email sends only a few emails per hour. While you have few coaches, you can turn **Confirm email** off so new coaches start straight away.
   - Later, connect a free email service (for example Resend or Brevo) under **Authentication → Emails → SMTP Settings** and turn confirmation back on.

## 2. The website (GitHub Pages)

1. Commit the updated `config.js` to the **SwimDesk** repository on GitHub. You can edit it on GitHub with the pencil icon.
2. **Settings → Pages**: under "Branch", choose **main** and **/ (root)**, then **Save**.
3. After a minute or two the site is live at **https://halemaa.github.io/SwimDesk/**

## 3. Make yourself the admin

1. Open `https://halemaa.github.io/SwimDesk/signin.html`, choose **I'm a coach → Create account** and sign up with your email. You can skip setting up a club.
2. In Supabase **SQL Editor**, run this with your own email:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
3. Open your **private admin link** (kept in your own notes, not linked anywhere on the site) and sign in.
4. Set the **monthly fee** and **how coaches pay you** (your M-Pesa number or Till), then tap **Save**.

## How coaches and members fit together

- **Everyone signs in at one place:** `signin.html`. People choose **I'm a coach** or **I'm a member**.
- **Coaches** get the coach desk (`app.html`): sessions, swimmers, payments, reminders and an inbox for sign-ups.
- **Members** (swimmers and parents) get their member page (`me.html`). It shows their swimmer's session, fees due, how to pay and payment history. Members can only see their own swimmers and can't change anything.
- **Linking a family:**
  - When a coach allocates a session, the WhatsApp message includes a one-time member link.
  - For swimmers the coach added by hand, there's an **Invite to member page** button on the swimmer's card.
- **New families** still register with no account through the club's sign-up link, or with the club code under **Sign in → I'm a member**.

## Running the service

- **New coach:** they sign up on the website. Their 3-month trial starts automatically, and you'll see them in your admin page.
- **Payments:**
  1. A coach pays your M-Pesa and types the code in their app.
  2. The code appears under **Payments to confirm** in your admin page.
  3. Check it against your M-Pesa SMS, then tap **Confirm — add 1 month**. Their app unlocks.
- **Special cases** (a discount month, a refund, extra trial time): set **Paid until** for that club in your admin page.
- **Late payers:**
  - In the last 14 days they see a blue banner.
  - After the end date they see a red banner for 7 days.
  - After that, their app is read-only until they pay. Their data is never deleted, and parents can still sign up.

## Good to know

- **Free plan limits:** 500 MB of data, 1 GB of photos and 50,000 users a month. That's enough for many clubs. With paying customers, consider Supabase Pro (about $25 a month), which adds daily backups and never pauses.
- **Data protection:** you now hold clubs' records, including children's names and photos. Under Kenya's Data Protection Act 2019 you may need to register with the Office of the Data Protection Commissioner (ODPC). Also publish a privacy notice and terms on the website.
- **Inactivity:** free Supabase projects pause after 7 days with no activity. Daily use by coaches prevents that.
