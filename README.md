# Bench Log — Dynamic Portfolio & Admin CMS

A personal portfolio website (**Bench Log**) built with React 19, TypeScript, esbuild, and hand-written CSS, powered by **Firebase** (Authentication + Cloud Firestore for all textual data and settings) and **Cloudinary** (signed uploads, optimization, and deletion for images, videos, and PDFs).

The public site preserves the original Bench Log design (flat mint backdrop, orange header/tab bar, cream paper cards, thick ink borders, hard offset shadows, Fraunces display type, and ruled-notebook bench notes), and the `/admin` Studio uses the exact same visual design system and mirrors the frontend structure.

---

## 1. Project Architecture

```
portfolio-main/
├── api/                         # Vercel Serverless Functions (Node.js)
│   ├── _auth.mjs                # Verifies Firebase ID token + admin claim
│   └── cloudinary/
│       ├── sign.mjs             # Generates signed Cloudinary upload params
│       └── delete.mjs           # Deletes assets from Cloudinary securely
├── scripts/
│   └── set-admin.mjs            # Grants/revokes Firebase `admin: true` claim
├── src/
│   ├── components/
│   │   ├── admin/               # Admin Studio modules mirroring frontend
│   │   ├── Art.tsx              # Original SVG project cover art
│   │   ├── Featured.tsx         # Featured build card + tabs
│   │   ├── Icon.tsx             # Hand-drawn SVG icon set
│   │   ├── Layout.tsx           # Header, Footer, Backdrop, Mobile TabBar
│   │   ├── Player.tsx           # "Now building..." spinning record panel
│   │   └── ui.tsx               # Chips, StatusMeter, ProjectRow, ExperienceCard
│   ├── data/
│   │   ├── content.ts           # Starter template & empty fallback
│   │   ├── ContentContext.tsx   # Firestore hydration & SEO meta sync
│   │   ├── firestoreService.ts  # CRUD, ordering, seeding, sample cleanup
│   │   ├── selectors.ts         # Filtering, sorting, formatting helpers
│   │   └── types.ts             # Strongly typed CMS schema
│   ├── lib/
│   │   ├── cloudinary.ts        # Signed upload, delete, URL optimization
│   │   └── firebase.ts          # Firebase App, Auth, Firestore, Analytics
│   ├── pages/
│   │   ├── Home.tsx             # /
│   │   ├── Work.tsx             # /work
│   │   ├── Project.tsx          # /work/:slug
│   │   ├── Journey.tsx          # /journey
│   │   ├── Credentials.tsx      # /credentials
│   │   ├── About.tsx            # /about
│   │   ├── Admin.tsx            # /admin (protected CMS)
│   │   └── NotFound.tsx         # 404
│   ├── styles/global.css        # Bench Log + Admin Studio design tokens & CSS
│   ├── main.tsx                 # App root & route mapping
│   └── router.tsx               # Lightweight History API router
├── .env.example                 # Environment variable template (safe for Git)
├── build.mjs                    # esbuild bundler + .env loader + local /api dev server
├── firebase.json                # Firebase CLI config for Firestore rules
├── firestore.rules              # Strict public-read / admin-write security rules
└── vercel.json                  # Vercel build & SPA/API routing config
```

---

## 2. Technologies & Dependencies

- **Frontend:** React 19, TypeScript 5.6, hand-written CSS (`src/styles/global.css`), esbuild 0.25
- **Database & Auth:** `firebase` v11+ (Cloud Firestore, Email/Password Auth, optional Analytics)
- **Media Storage:** Cloudinary (`res.cloudinary.com`) via authenticated Vercel Serverless Functions
- **Admin Claim Tooling:** `firebase-admin` (devDependency for `scripts/set-admin.mjs`)
- **Hosting:** Vercel (`npm run build` -> `dist/`, plus `/api/*` serverless functions)

---

## 3. Firebase Project & Authentication Setup

1. Open [Firebase Console](https://console.firebase.google.com/) and select your Firebase project (`<your_project_id>`).
2. **Enable Firestore Database:**
   - Go to **Build -> Firestore Database -> Create database**.
   - Choose **Production mode** and select your preferred region.
3. **Enable Email/Password Authentication:**
   - Go to **Build -> Authentication -> Get started**.
   - Under **Sign-in method**, enable **Email/Password** (leave "Email link" disabled if not needed).
4. **Create the Initial Administrator Account:**
   - In **Authentication -> Users**, click **Add user**.
   - Enter your admin email and a strong password.
   - Public registration is intentionally NOT exposed anywhere in the app. (Optionally, in Firebase Console -> Authentication -> Settings -> User actions, you can uncheck "Enable create (sign-up)" to disable client-side sign-ups at the provider level as well.)

---

## 4. Granting the `admin: true` Custom Claim (Required for Security Rules)

Firestore security rules and `/api/cloudinary/*` endpoints require the Firebase Auth custom claim `admin: true` so no ordinary authenticated user can modify your data.

1. In Firebase Console, go to **Project Settings -> Service accounts -> Generate new private key**.
2. Save the downloaded JSON file as `service-account.json` in `portfolio-main/` (this filename is gitignored — **never commit it**).
3. Run the setup script:
   ```bash
   node scripts/set-admin.mjs your-admin-email@example.com
   ```
4. If you are already signed in on `/admin`, click **Refresh Access** or sign out and sign back in to refresh your ID token.

---

## 5. Environment Variables (`.env` & Vercel)

Copy `.env.example` to `.env` for local development (`.env` is gitignored):

| Variable | Visibility | Purpose |
| --- | --- | --- |
| `PUBLIC_FIREBASE_API_KEY` | Public (client) | Firebase web API key |
| `PUBLIC_FIREBASE_AUTH_DOMAIN` | Public (client) | Firebase auth domain |
| `PUBLIC_FIREBASE_PROJECT_ID` | Public (client) | Firebase project ID (also used by `/api/_auth.mjs`) |
| `PUBLIC_FIREBASE_STORAGE_BUCKET` | Public (client) | Firebase storage bucket |
| `PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Public (client) | Firebase sender ID |
| `PUBLIC_FIREBASE_APP_ID` | Public (client) | Firebase web app ID |
| `PUBLIC_FIREBASE_MEASUREMENT_ID` | Public (client) | Google Analytics ID (optional) |
| `PUBLIC_CLOUDINARY_CLOUD_NAME` | Public (client) | Cloudinary cloud name (`your_cloudinary_cloud_name`) |
| `CLOUDINARY_API_KEY` | Server-only | Cloudinary API key (`your_cloudinary_api_key`) |
| `CLOUDINARY_API_SECRET` | **Secret (server-only)** | Cloudinary API secret from Cloudinary Console -> View API Keys |
| `ADMIN_EMAIL` | **Server-only (optional)** | Admin email for server-side `/api/*` verification |

> **Security note:** `build.mjs` only injects `PUBLIC_*` variables into the browser bundle. `CLOUDINARY_API_SECRET` and `ADMIN_EMAIL` remain strictly on the server (`/api/*`).

---

## 6. Firestore Database Schema

- `siteConfig/profile` — Personal details, hero copy, status, bio paragraphs, skills, custom `skillGroups`, interests, `photoUrl`, `resumeUrl`, `sample`.
- `siteConfig/settings` — `initialized` flag, SEO title/description, backdrop watermark, nav labels, hero section labels/counts, `showExperienceOnHome`, page headings, footer note, `showSampleBadges`, and `stats`.
- `projects/{slug}` — Projects (`category`: `web | electronics`, `kind`, `status`, `featured`, `aiAssisted`, `stack`, `links`, `codeFiles`, `intent`, `build`, `notes`, `outcome`, `thumbnailUrl`, `videoUrl`, `gallery`, `circuit`/`firmware`/`webpage` triptych, `order`, `sample`).
- `experience/{id}` — Work experience, internships, freelancing, hackathons, workshops, achievements, extracurriculars (`featuredOnHome` toggle to display on `/`, `points`, `imageUrl`, `videoUrl`, `order`, `sample`).
- `journey/{id}` — Timeline milestones (`date`, `kind`, `title`, `summary`, `projectSlug`, `imageUrl`, `videoUrl`, `order`, `sample`).
- `qualifications/{id}` — Education entries (`title`, `place`, `department`, `startYear`, `endYear`, `span`, `status`, `points`, `order`, `sample`).
- `certificates/{id}` — Certificates (`title`, `issuer`, `date`, `credentialUrl`, `imageUrl`, `order`, `sample`).
- `socialLinks/{id}` — Dynamic social & contact links (`platform`, `label`, `url`, `icon`, `visible`, `order`).
- `media/{id}` — Admin-only inventory of Cloudinary uploads (`url`, `publicId`, `resourceType`, `folder`, `label`, `format`, `bytes`, `createdAt`).

---

## 7. Deploying Firestore Security Rules

Deploy `firestore.rules` using Firebase CLI:

```bash
npm install -g firebase-tools
firebase login
firebase use <your_project_id>
firebase deploy --only firestore:rules
```

Or copy the contents of `firestore.rules` directly into **Firebase Console -> Firestore Database -> Rules -> Publish**.

---

## 8. Cloudinary Setup

1. Log in to [Cloudinary Console](https://console.cloudinary.com/).
2. Copy your **API Secret** (under **Settings -> API Keys -> View API Keys**).
3. Add `CLOUDINARY_API_SECRET=<your_secret>` to `.env` locally and to Vercel Environment Variables.
4. No unsigned upload preset is required — `/api/cloudinary/sign` generates short-lived signed upload signatures only for authenticated admins, and `/api/cloudinary/delete` deletes replaced/removed assets securely.

---

## 9. Local Development

Requires Node 20+.

```bash
npm install
# Fill in CLOUDINARY_API_SECRET (and optionally ADMIN_EMAIL) in .env
npm run dev        # Starts http://localhost:3000 with hot rebuild + /api/* routes
```

Typecheck and production build:

```bash
npm run check      # Runs `tsc --noEmit && node build.mjs`
```

---

## 10. Deploying to Vercel

1. Push the project repository to GitHub (verify `.env` and `service-account.json` are NOT tracked).
2. Import the repository in **Vercel -> Add New Project**.
3. Vercel automatically uses `vercel.json` (`buildCommand: "npm run build"`, `outputDirectory: "dist"`).
4. In **Project Settings -> Environment Variables**, add all variables from `.env.example` (including `CLOUDINARY_API_SECRET`).
5. Deploy!

### Pre-Launch Checklist
- [ ] Firebase Email/Password auth enabled and admin user created.
- [ ] `node scripts/set-admin.mjs <admin-email>` executed successfully.
- [ ] `firestore.rules` published in Firebase Console / deployed via CLI.
- [ ] All `PUBLIC_FIREBASE_*`, `PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` set in Vercel Environment Variables.
- [ ] Sign in at `/admin`, click **Import Starter Content to Firestore** (or **Delete All Sample Items** once your real data is added).

---

## 11. Using the Admin Studio (`/admin`)

- Visit `/admin` (or click **Admin Studio** in the footer) and sign in with your Firebase admin email & password.
- **Overview:** View counts, import starter content into Firestore, or delete all `Sample` placeholder items in one click.
- **Home & Hero:** Edit the hero headline, lede, bench status, button labels, stats counters, and toggle **Experience & milestones** on the Home page.
- **Work / Projects:** Add, edit, delete, reorder, feature, upload thumbnails/demo videos/galleries, and manage electronics Circuit/Firmware/Webpage sections.
- **Experience & Wins:** Add work, internships, freelancing, hackathons, workshops, and achievements; toggle **On Home** per item.
- **Journey / Credentials / About & Social / Site & Labels / Media Library:** Full CRUD, reordering, Cloudinary upload/replace/delete, and confirmation dialogs before destructive actions.

---

## 12. Troubleshooting

- **"Account lacks administrator claim" after login:** Run `node scripts/set-admin.mjs <your-email>` with your `service-account.json` and click **Refresh Access** (or log out and log back in).
- **"Cloudinary server credentials are incomplete":** Ensure `CLOUDINARY_API_SECRET`, `CLOUDINARY_API_KEY`, and `PUBLIC_CLOUDINARY_CLOUD_NAME` are set in `.env` (restart `npm run dev` after editing `.env`) or in Vercel Environment Variables (redeploy after adding).
- **Deleted sample items reappear:** Ensure you are signed in and click **Import Starter Content to Firestore** or save any edit so `siteConfig/settings.initialized` becomes `true`. Once initialized, deletions are permanent.
- **Firebase `permission-denied` errors:** Confirm `firestore.rules` is deployed and your user token includes `admin: true`.
