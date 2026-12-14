<div align="center">

<img src="public/logos/logo.png" alt="Splitr" width="220" />

### Split expenses. Simplify life.

Track shared costs with friends and groups, see who owes whom in real time, and settle up.

**[Open the live app →](https://spliter-master.vercel.app)**

![Next.js](https://img.shields.io/badge/Next.js-16-000?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)
![Convex](https://img.shields.io/badge/Convex-realtime-f3701e?style=flat-square)
![Clerk](https://img.shields.io/badge/Clerk-auth-6c47ff?style=flat-square&logo=clerk&logoColor=white)

[Screenshots](#-screenshots) · [Features](#-features) · [Themes](#-themes) · [Run it locally](#-run-it-locally) · [Deploy](#-deploy)

<br />

<img src="docs/screenshots/landing.png" alt="Splitr landing page" width="900" />

</div>

---

## 📸 Screenshots

The signed-in screens below are filled with sample data.

| Dashboard | Group ledger |
|:---:|:---:|
| <img src="docs/screenshots/dashboard-light.png" alt="Dashboard showing overall balance, people, groups and monthly spending" /> | <img src="docs/screenshots/group.png" alt="Group page with balances, members and expenses" /> |

## ✨ Features

| | |
|---|---|
| 👥 **Groups and one-to-one** | Keep a trip, a flat or a single friend in its own ledger. |
| ✂️ **Three ways to split** | Equally, by percentage or by exact amount, with a live preview that says what is still unassigned. |
| 📒 **Readable ledger** | Every expense says what *you lent* or *you owe*. |
| 🤝 **Settle up** | Record a payment, with the full balance one tap away. |
| 📊 **Spending at a glance** | Your overall balance, who it involves, and your share month by month. |
| ⚡ **Real time** | Convex pushes new expenses to everyone without a refresh. |
| 📬 **Email jobs** | Daily payment reminders and a monthly AI spending summary. |
| 📱 **Works on phones** | A bottom bar puts Dashboard, Add and Contacts within thumb reach. |

## 🎨 Themes

Pick one from the palette icon in the header. **System** follows your device, and the choice is remembered.

| Light | Dark |
|:---:|:---:|
| <img src="docs/screenshots/dashboard-light.png" alt="Light theme" /> | <img src="docs/screenshots/dashboard-dark.png" alt="Dark theme" /> |
| **Butter** (`#F4F0BB`) | **Lagoon** |
| <img src="docs/screenshots/dashboard-butter.png" alt="Butter theme" /> | <img src="docs/screenshots/dashboard-lagoon.png" alt="Lagoon theme" /> |

All colours are CSS variables in [`app/globals.css`](app/globals.css). To add a theme, copy one of the blocks there, then list its name in [`components/theme-provider.jsx`](components/theme-provider.jsx) and [`components/theme-switcher.jsx`](components/theme-switcher.jsx).

## 🛠️ Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router), React 19, JavaScript |
| Styling and UI | Tailwind CSS 4, shadcn/ui on Radix, Recharts, next-themes |
| Data | Convex (real-time database and functions) |
| Auth | Clerk |
| Jobs and email | Inngest, Resend |
| AI | Google Gemini |
| Hosting | Vercel |

```mermaid
flowchart LR
  U[Browser] -->|sign in| C[Clerk]
  U <-->|live queries| X[(Convex)]
  I[Inngest cron] -->|/api/inngest| N[Next.js on Vercel]
  N --> X
  N --> G[Gemini]
  X --> R[Resend email]
```

## 🚀 Run it locally

You need Node.js 20.9 or newer, and free [Clerk](https://clerk.com) and [Convex](https://convex.dev) accounts.

```bash
git clone https://github.com/sahastraWin/spliter-master.git
cd spliter-master
npm install
```

Create `.env.local`:

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_JWT_ISSUER_DOMAIN=https://your-app.clerk.accounts.dev
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Convex (written for you by `npx convex dev`)
CONVEX_DEPLOYMENT=dev:...
NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud

# Only needed for the email jobs
JOBS_SECRET=a-long-random-string
GEMINI_API_KEY=...
RESEND_API_KEY=re_...
INNGEST_EVENT_KEY=...
INNGEST_SIGNING_KEY=...
```

Then:

1. In Clerk, create a JWT template named `convex`.
2. In the Convex dashboard, set `CLERK_JWT_ISSUER_DOMAIN` to the same value as above.
3. For the email jobs, give Convex the same `JOBS_SECRET` as `.env.local`: `npx convex env set JOBS_SECRET <value>`.
4. Run these in two terminals:

```bash
npx convex dev
```

```bash
npm run dev
```

Open <http://localhost:3000>. To try an expense with someone, sign up with a second account first: you can only add people who already use the app.

## ⚙️ Background jobs

| Job | Schedule (UTC) | What it sends |
|---|---|---|
| Payment reminders | Daily, 10:00 | Outstanding one-to-one balances |
| Spending insights | 1st of the month, 08:00 | A Gemini summary of last month's expenses |

The jobs run without a signed-in user, so the functions they call require `JOBS_SECRET`. Set the same value in Vercel and in Convex (`npx convex env set --prod JOBS_SECRET <value>`); without it they refuse every call.

The insights job sends your expense records to Google Gemini. The sender address is Resend's test address, which only delivers to your own Resend account until you verify a domain.

## 🌍 Deploy

1. Import the repository in [Vercel](https://vercel.com/new) and add the environment variables.
2. Publish backend changes to Convex:

```bash
npx convex deploy
```

3. In Inngest, register `https://<your-domain>/api/inngest`.

Pushing to `main` redeploys the site. It does **not** redeploy Convex functions, so run step 2 when anything in `convex/` changes.

## 📁 Project structure

```
app/
  (auth)/               sign-in and sign-up
  (main)/               dashboard, contacts, groups, person, expenses, settlements
  api/inngest/          job endpoint
components/
  ui/                   shadcn primitives
  shared/               page header, split bar, empty and loading states
convex/                 schema, queries and mutations
lib/                    money formatting, categories, Inngest jobs
```

## 📝 Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the build |
| `npm run lint` | ESLint |

## 🤝 Contributing

Fork, create a branch, and open a pull request.

## 🙏 Acknowledgments

[RoadsideCoder](https://www.youtube.com/@RoadsideCoder) for the original tutorial inspiration, and the teams behind Convex, Clerk, Inngest, Resend and shadcn/ui.
