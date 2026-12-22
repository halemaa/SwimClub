# Swim club app — setup guide

Hosting and the database are free. It takes about 20 minutes, once.
Do it with the coach, using **the coach's own email** for every account, so the app, the data and the login belong to him alone.

What's in this folder:

| File | What it is |
|---|---|
| `index.html` | The sign-up page for parents and swimmers (public) |
| `coach.html` | The coach desk (needs the coach's password) |
| `config.js` | Where you paste the two codes from Supabase (and your country code) |
| `setup.sql` | Builds the database — you paste it into Supabase once |

---

## Part A — The database (Supabase, free)

1. Go to **supabase.com** and tap **Start your project**. Sign up with the coach's email.
2. Tap **New project**. Name it `swim-club`, type a database password (write it down somewhere safe), choose the region nearest to you, and tap **Create new project**. Wait a minute or two until it's ready.
3. In the left menu open **SQL Editor**, then **New query**. Open `setup.sql`, copy everything in it, paste it into the box, and tap **Run**. It should say *Success*.
4. Left menu: **Authentication → Users → Add user → Create new user**. Type the coach's email and a password for the app, tick **Auto confirm user**, and tap **Create user**. This is the login for the coach desk.
5. **Important:** go to **Authentication → Sign In / Providers** and turn **off** "Allow new users to sign up". This stops strangers from making their own login.
6. Go to **Project Settings → API Keys** (or **Data API**). Copy the **Project URL** and the **Publishable key** (older projects call it the *anon public* key).
7. Open `config.js` in any text editor (Notepad on Windows, TextEdit on Mac) and replace the two example values at the top with what you copied. Keep the quote marks. Don't change the `LICENSE` part. Save the file.
   Never use the *secret* or *service_role* key — it must not go in a web page.

## Part B — Put it online (pick ONE option, both free)

### Option 1: the coach's own GitHub (recommended)

1. Make a free GitHub account for the coach at **github.com**, using his email.
2. Signed in as the coach, open the template repository and tap **Use this template → Create a new repository**. Name it `swim-club`, choose **Public**, and tap **Create repository**.
3. In the new repository, open `config.js`, tap the pencil icon, paste the two Supabase values (and change `COUNTRY_CODE` if the club isn't in Kenya), then tap **Commit changes**.
4. Go to **Settings → Pages**. Under "Branch", choose **main** and **/ (root)**, then **Save**. Wait a minute or two.

Your two links:

- **Sign-up page (share with parents):** `https://coachname.github.io/swim-club/`
- **Coach desk (keep private):** `https://coachname.github.io/swim-club/coach.html`

### Option 2: Netlify

1. Fill in `config.js` on your computer first (any text editor; keep the quote marks).
2. Sign up at **netlify.com** with the coach's email.
3. Tap **Add new site → Deploy manually** and drag this whole folder onto the page.
4. Optional: **Site configuration → Change site name** (e.g. `kilifi-swim`).

Your links are `https://your-site.netlify.app` (sign-up page) and `https://your-site.netlify.app/coach.html` (coach desk).

## Part C — First use

1. Open the coach desk link and sign in with the login from Part A, step 4.
2. Follow the **Getting started** box: club details (WhatsApp number and payment details), then time slots, then swimmers.
3. Share the sign-up page link in WhatsApp groups and statuses. New sign-ups appear in the coach's inbox (tray icon, top right) with their photo.

Tip: on the coach's phone, open the coach desk, then use the browser menu **Add to Home screen** so it opens like an app.

---

## Good to know

- **Subscription:** the first 3 months are free. Near the end, the coach desk shows a banner with the monthly fee and how to pay. If payment is more than 7 days late, the coach desk locks until it's paid. Swimmers and payments are kept safe, **Download my data** always works, and the parents' sign-up page never stops.

- **Free hosting limits:** 500 MB of data and 1 GB of photos — enough for thousands of swimmers.
- **Keep it awake:** Supabase pauses free projects that get no use for 7 days. Using the coach desk once a week is enough. If it does pause, Supabase emails the coach first, and he can tap **Restore** on the project.
- **WhatsApp reminders** are one tap each: the app writes the message and opens WhatsApp, and the coach presses send. Fully automatic sending needs the paid WhatsApp Business API.
- **Changing the app later:** edit the files, then on Netlify open the site, go to **Deploys**, and drag the folder in again. The coach's data is safe in Supabase and isn't touched.

## Handover checklist (for the developer)

When you hand the app to the club, check that:

- [ ] The Supabase project is in the **coach's** account. If you made it, use **Organization settings → Members** to invite him as Owner, then remove yourself.
- [ ] The GitHub repository or Netlify site is in the **coach's** account. If it's in yours, use **Settings → Transfer ownership** on GitHub, or **Transfer site** on Netlify.
- [ ] The coach knows his coach-desk password. You can change it in Supabase under **Authentication → Users**.
- [ ] "Allow new users to sign up" is **off** in Supabase.
- [ ] One test sign-up from a phone shows up in the coach's inbox. Then decline it to delete it.
