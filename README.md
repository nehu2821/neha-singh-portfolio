# ⚡ Full Stack Developer Portfolio

Modern, animated portfolio website with a working **Node.js + Express backend**.

## ✨ Features

**Frontend**
- Dark glassmorphism design, gradient text, floating blobs, cursor glow
- Typing animation, 3D tilt code card, scroll-reveal animations
- Animated skill bars & counters, infinite tech marquee
- Project filter (All / Full Stack / Frontend / Backend), data API se aata hai
- Experience timeline, fully responsive with mobile menu
- Live API status badge + visit counter

**Backend**
- REST API (Express)
- Contact form → validation, spam honeypot, rate limit (5 per 15 min per IP)
- Messages JSON file mein save hote hain (`data/messages.json`)
- Password-protected **Admin panel** (`/admin`): messages padhein, mark read, reply, delete
- Security headers, safe atomic file writes

## 🚀 Run kaise karein

```bash
npm install
cp .env.example .env      # ADMIN_KEY badal dein
npm start                 # ya: npm run dev  (auto-reload)
```

Open karein:
- Website → http://localhost:3000
- Admin → http://localhost:3000/admin

## ✏️ Apni details kaise daalein

Sirf **`data/profile.json`** edit karein — naam, roles, about, stats, skills, experience, projects, social links. Restart ki zaroorat nahi (har request pe file padhi jaati hai).

## 📡 API Endpoints

| Method | Route | Kaam |
|---|---|---|
| GET | `/api/health` | Server status |
| GET | `/api/profile` | Profile data |
| GET | `/api/projects?tag=fullstack` | Projects (filter optional) |
| POST | `/api/contact` | Contact message bhejein |
| POST | `/api/visit` | Visit counter |
| GET | `/api/admin/messages` | Saare messages (header `x-admin-key`) |
| PATCH | `/api/admin/messages/:id/read` | Read/unread toggle |
| DELETE | `/api/admin/messages/:id` | Message delete |

## 🌐 Deploy (free)

**Render.com** (recommended): GitHub pe push karein → New Web Service → Build `npm install`, Start `npm start` → Environment mein `ADMIN_KEY` set karein.
Railway / Fly.io / koi bhi VPS bhi chalega.

> Note: Render free tier pe disk restart par reset ho sakta hai. Messages permanent rakhne ke liye baad mein MongoDB Atlas / PostgreSQL jod sakte hain.

## 📁 Structure
```
portfolio/
├── server.js          # Express backend
├── data/profile.json  # Aapka saara content
├── public/
│   ├── index.html     # Main website
│   ├── styles.css
│   ├── app.js
│   └── admin.html     # Admin dashboard
└── .env.example
```
