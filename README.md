# Swim Club Coach Desk

A free, mobile-first web app for small swimming clubs. Parents register online, and the coach manages swimmers, time slots and fees from his phone, with one-tap WhatsApp payment reminders sent two days before each fee is due.

Built by **Halima Said** for **Coach Ali's swim club**, and reusable by any club.

## Features

- **Public sign-up page:** parents pick a time slot (with live "places left"), enter the swimmer's details and upload a photo, step by step.
- **Coach inbox:** new sign-ups arrive automatically. The coach allocates a slot and confirms with a pre-written WhatsApp message.
- **Swimmers** grouped by time slot and age group (Tots, Kids, Juniors, Teens, Adults), each with a profile photo.
- **Time slots** with days, times, fee and capacity.
- **Payments:** record M-Pesa, cash or bank payments, send a WhatsApp receipt, and see monthly totals by slot. Due dates move forward automatically (weekly, monthly or per term).
- **Reminders:** a daily list of fees due in 2 days and overdue fees, each one tap to send on WhatsApp.
- Plain-language instructions on every screen, for users with no tech background.

## How it's built

- **Frontend:** plain HTML, CSS and JavaScript, with no build step. It works on any static host (GitHub Pages, Netlify).
- **Backend:** [Supabase](https://supabase.com) free tier, using Postgres, Auth (coach login) and Storage (private photo bucket).
- **Security:** row-level security policies (`setup.sql`).
  - The public page can only *insert* a pending sign-up and upload a photo into `signups/`.
  - The public page can read the club's slots and payment details, plus anonymous place counts through a `security definer` function.
  - It can never read, change or delete swimmer records.
  - Only the signed-in coach can see or manage data. Public sign-ups are disabled in Supabase Auth.
- **WhatsApp:** `wa.me` click-to-chat links with pre-filled messages. There's no paid WhatsApp Business API, so the whole app runs at zero cost.

## Run your own copy

Each club runs its **own** copy with its **own** Supabase project, so its data and login belong only to that club.

1. Click **Use this template → Create a new repository** (or download the files).
2. Follow [SETUP-GUIDE.md](SETUP-GUIDE.md) (about 20 minutes, all free).

| File | Purpose |
|---|---|
| `index.html` | Public sign-up page |
| `coach.html` | Coach desk (login required) |
| `config.js` | Your Supabase URL, publishable key and country code |
| `setup.sql` | Creates tables, security policies and photo storage |

## License

MIT. See [LICENSE](LICENSE).
