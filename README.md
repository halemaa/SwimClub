# SwimDesk

**Run your swim club from your phone.** A web app for swimming coaches: parents sign up online, and coaches manage swimmers, time slots and fees, with one-tap WhatsApp payment reminders.

**3 months free, then a monthly subscription.** Start at https://halemaa.github.io/SwimDesk/

Built by **Halima Said**. © 2026 Halima Said, all rights reserved.

## Features

- **Coach accounts:** any coach can sign up, set up a club in a minute and start a 3-month free trial.
- **Public sign-up page for each club:** parents pick a time slot (with live places left), enter the swimmer's details and add a photo.
- **Inbox:** new sign-ups arrive automatically. The coach allocates a slot and confirms on WhatsApp.
- **Swimmers** grouped by time slot and age group, each with a profile photo.
- **Payments:** record M-Pesa, cash or bank payments, send WhatsApp receipts and see monthly totals.
- **Reminders:** fees due in 2 days and overdue fees, one tap each on WhatsApp.
- **Subscription:**
  - Coaches pay by M-Pesa and enter the code in the app. The admin confirms it, which adds a month.
  - There are reminder banners before the end, then 7 days' grace. After that, changes are paused until payment. Reading and downloading data always works.
- **Member page for families:** coaches send a one-time invite link on WhatsApp. Parents create a free account and see their swimmer's session, fees due, how to pay and payment history. Members can only read their own swimmers.
- **Admin dashboard:** all clubs and their status, payments waiting for confirmation, and the price setting.

## How it's built

- **Frontend:** plain HTML, CSS and JavaScript, hosted on GitHub Pages.
- **Backend:** Supabase, using Postgres, Auth and private Storage for photos.
- **Multi-club security:** enforced by row-level security in the database (`setup.sql`), not by the page.
  - Each club can see only its own swimmers, payments and photos.
  - The subscription is enforced in the database. When a club's trial or paid period plus the grace days has ended, inserts, updates and deletes are refused, while reads stay allowed. Coaches can't change their own trial or paid dates (column privileges plus a trigger).
  - The public sign-up page can only *add* a pending sign-up and upload a photo to that club's folder. It can never read swimmer data.
  - Admin actions are `security definer` functions that check the `admins` table.

| Page | Who uses it |
|---|---|
| `index.html` | Public website and pricing |
| `signin.html` | One sign-in for everyone: choose coach or member, sign in or create an account |
| `me.html` | Members (swimmers and parents): sessions, fees due, how to pay, receipts |
| `app.html` | Coaches (sign in or create an account) |
| `join.html?c=club-link` | Parents (each club has its own link) |
| (private admin link) | Halima only: confirm payments, manage clubs and prices |

## License

Proprietary, all rights reserved. See [LICENSE](LICENSE).
