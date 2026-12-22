# Swim Club Coach Desk

A free, mobile-first web app for small swimming clubs. Parents register online, and the coach manages swimmers, time slots and fees from his phone, with one-tap WhatsApp payment reminders sent two days before each fee is due.

Built by **Halima Said**. © 2026 Halima Said, all rights reserved. Available to clubs as a subscription: a 3-month free trial, then a monthly fee.

## Features

- **Public sign-up page:** parents pick a time slot (with live "places left"), enter the swimmer's details and upload a photo, step by step.
- **Coach inbox:** new sign-ups arrive automatically. The coach allocates a slot and confirms with a pre-written WhatsApp message.
- **Swimmers** grouped by time slot and age group (Tots, Kids, Juniors, Teens, Adults), each with a profile photo.
- **Time slots** with days, times, fee and capacity.
- **Payments:** record M-Pesa, cash or bank payments, send a WhatsApp receipt, and see monthly totals by slot. Due dates move forward automatically (weekly, monthly or per term).
- **Reminders:** a daily list of fees due in 2 days and overdue fees, each one tap to send on WhatsApp.
- Plain-language instructions on every screen, for users with no tech background.
- **Subscription licensing:** a free trial, then a monthly fee. The app checks each club's licence with the developer's licence server. It warns 14 days before the end and gives 7 days' grace, then the coach desk locks. Data export is always available. If the licence server can't be reached, the app keeps working.

## How it's built

- **Frontend:** plain HTML, CSS and JavaScript, with no build step. It works on any static host (GitHub Pages, Netlify).
- **Backend:** [Supabase](https://supabase.com) free tier, using Postgres, Auth (coach login) and Storage (private photo bucket).
- **Security:** row-level security policies (`setup.sql`).
  - The public page can only *insert* a pending sign-up and upload a photo into `signups/`.
  - The public page can read the club's slots and payment details, plus anonymous place counts through a `security definer` function.
  - It can never read, change or delete swimmer records.
  - Only the signed-in coach can see or manage data. Public sign-ups are disabled in Supabase Auth.
- **WhatsApp:** `wa.me` click-to-chat links with pre-filled messages. There's no paid WhatsApp Business API, so it runs on free hosting and free database plans.

## Getting it for your club

This is commercial software. The code is shown here for viewing only. To use it, a club needs a licence from Halima Said, which includes:

- **3 months free**, then a monthly subscription.
- The club's **own** database and login, so its data belongs only to the club.
- Setup guide and support.

Contact: https://github.com/halemaa

| File | Purpose |
|---|---|
| `index.html` | Public sign-up page |
| `coach.html` | Coach desk (login required, subscription check) |
| `config.js` | Club's Supabase details, country code and licence ID |
| `setup.sql` | Club database: tables, security policies, photo storage |
| `licensing/` | Developer's licence server and how to manage subscriptions |

## License

Proprietary, all rights reserved. See [LICENSE](LICENSE).
