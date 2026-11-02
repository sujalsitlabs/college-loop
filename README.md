# 🎓 College Loop — SIT Tumakuru Student Marketplace

A hyperlocal, peer-to-peer student marketplace built exclusively for the students of **Siddaganga Institute of Technology (SIT), Tumakuru**.

Seniors and students can list campus essentials they no longer need (textbooks, lab kits, calculators, electronics, blazers, hostel furniture, sports equipment), and juniors can buy them directly.

---

## 🌟 Key Features

- **SIT USN Verification:** Every student must sign up with a valid SIT USN (`1SI22CS012`, `1SI22ME059`, `1SI23AIML001`, `4SI21EC080`, etc.). Flexible real-time format validation.
- **Direct UPI Payment Engine:** Zero platform cuts or wallet locks. Payments go directly to the respective seller's UPI ID.
  - Auto-generated dynamic UPI QR code (`upi://pay?...`) with exact order amount.
  - 1-click mobile intent links for **Google Pay**, **PhonePe**, and **Paytm**.
  - Two-step payment verification: Buyer clicks *"I have paid"*, Seller confirms *"Payment Received"*. Only then is the listing marked **Sold**.
  - Direct WhatsApp & Call buttons for hostel pickup coordination.
- **Seller Profile Guard:** Sellers must configure mandatory details (Phone, Email, Hostel Block `Block A-F` / `Day Scholar`, and UPI ID) before listing an item.
- **Admin Moderation Panel (`/admin`):**
  - Approve or Reject listings with rejection reasons.
  - Student directory and role management (`student` / `admin`).
  - View all platform transactions.
  - Category manager (CRUD operations).
  - 1-click demo data seeder.
- **Support Ticketing System:**
  - Integrated in the site footer, dashboard, and support page.
  - Admin can review, reply, and mark tickets as resolved.
- **Dark & Light Mode:** Tailored SIT blue theme (`#1E40AF`) with mobile-first responsive layout.

---

## 🛠️ Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + Lucide Icons + Class Variance Authority
- **Database & Auth:** Supabase (PostgreSQL, Row Level Security, Auth, Storage)
- **Payments:** Direct Peer-to-Peer UPI Protocol + QR Code Generator
- **Hosting:** Vercel

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) v18+ installed.
- A free account on [Supabase](https://supabase.com).

### 2. Clone and Install
```bash
git clone https://github.com/your-username/college-loop.git
cd college-loop
npm install
```

### 3. Supabase Database Setup
1. Create a project on [Supabase](https://supabase.com).
2. Go to the **SQL Editor** tab in your Supabase Dashboard:
   - Run the script located in [`supabase/schema.sql`](./supabase/schema.sql) (Creates all tables, Row Level Security policies, RPC functions, and storage bucket).
   - Run the script located in [`supabase/seed.sql`](./supabase/seed.sql) (Inserts default SIT categories).
3. Under **Authentication -> Providers -> Email**, disable *"Confirm email"* for instant student signups.
4. Under **Storage**, verify the bucket `listing-images` exists and is marked **Public**.

### 4. Configure Environment Variables
Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_ADMIN_EMAIL=admin@collegeloop.sit
```

### 5. Run the Local Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 👨‍💼 Admin Setup & Seeding Demo Listings

1. Navigate to `/signup` and create the administrator account:
   - **Email:** `admin@collegeloop.sit`
   - **USN:** `1SI00AD000`
   - **Name:** `College Loop Admin`
   - **Phone:** `9999999999`
   - **Password:** `Admin@SIT123`
2. The database trigger automatically assigns the `admin` role to `admin@collegeloop.sit`.
3. Visit [http://localhost:3000/admin](http://localhost:3000/admin) and click **"Seed demo listings"** to populate the marketplace with campus essentials.

---

## 📦 Deployment to Vercel

1. Push your repository to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of College Loop"
   git remote add origin https://github.com/<your-username>/college-loop.git
   git push -u origin main
   ```
2. Go to [Vercel](https://vercel.com) and click **"Add New Project"**.
3. Import your `college-loop` repository.
4. In the **Environment Variables** section, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (Set to your Vercel URL, e.g. `https://college-loop.vercel.app`)
   - `NEXT_PUBLIC_ADMIN_EMAIL` (`admin@collegeloop.sit`)
5. Click **Deploy**.

---

## 📄 License
MIT License. Built for the students of Siddaganga Institute of Technology, Tumakuru.
