# certifi — Certificate Verification System

A full-stack MERN application for managing and verifying internship completion certificates.

---

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18, Vite, Tailwind CSS, Axios |
| Backend   | Node.js, Express.js, JWT Auth     |
| Database  | MongoDB with Mongoose             |
| PDF Gen   | PDFKit                            |
| Excel     | xlsx (SheetJS)                    |

---

## Features

- **Admin**: Secure login, Excel bulk upload, manage/delete certificates, dashboard stats
- **Students**: Search by Certificate ID, view certificate preview, download PDF
- **Security**: JWT auth, bcrypt passwords, role-based access, input validation
- **PDF**: Beautifully designed A4 landscape certificate with gold-themed design

---

## Prerequisites

- Node.js >= 18.x
- MongoDB (local or Atlas URI)
- npm >= 9.x

---

## Project Structure

```
certifi/
├── server/                 # Express backend
│   ├── config/db.js        # MongoDB connection
│   ├── controllers/        # Route handlers
│   ├── middleware/         # Auth, upload, error handler
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API routes
│   ├── utils/              # PDF gen, Excel parser, token gen
│   ├── uploads/            # Temp Excel file storage (auto-created)
│   └── server.js           # Entry point
│
├── client/                 # React frontend (Vite)
│   └── src/
│       ├── context/        # Auth context
│       ├── components/     # Navbar, ProtectedRoute
│       ├── pages/          # All pages
│       └── services/api.js # Axios API layer
│
└── README.md
```

---

## Setup & Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd certifi
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create your `.env` file:

```bash
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/certifi
JWT_SECRET=change_me_to_a_long_random_secret_32_plus_chars
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 3. Setup Frontend

```bash
cd ../client
npm install
```

### 4. Run the Application

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
# Server starts at http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
# App opens at http://localhost:5173
```

Or run both from root (requires `concurrently`):
```bash
# From project root
npm install
npm run dev
```

---

## First-Time Setup

### Create an Admin Account

1. Open `http://localhost:5173/admin/login`
2. Click **Register**
3. Fill in name, email, password
4. Set role to **Admin**
5. Submit — you'll be logged in as admin

### Upload Certificates

1. Prepare an Excel file (`.xlsx`) with these columns:
   - `CertificateID` — Unique ID (e.g., `CERT001`)
   - `StudentName` — Full name
   - `Domain` — Internship domain (e.g., `Web Development`)
   - `StartDate` — DD-MM-YYYY or Excel date
   - `EndDate` — DD-MM-YYYY or Excel date

2. Go to **Dashboard → Upload Certificates**
3. Drag & drop or browse for your file
4. Click **Upload** — duplicates are automatically skipped

### Verify a Certificate (Student)

1. Go to `http://localhost:5173/verify`
2. Enter the Certificate ID (e.g., `CERT001`)
3. Click **Search Certificate**
4. View the certificate and download as PDF

---

## API Reference

### Auth Endpoints

| Method | Endpoint              | Description       | Access  |
|--------|-----------------------|-------------------|---------|
| POST   | /api/auth/register    | Create account    | Public  |
| POST   | /api/auth/login       | Login & get token | Public  |
| GET    | /api/auth/me          | Get current user  | Private |

### Certificate Endpoints

| Method | Endpoint                              | Description              | Access       |
|--------|---------------------------------------|--------------------------|--------------|
| POST   | /api/certificates/upload              | Bulk upload from Excel   | Admin only   |
| GET    | /api/certificates                     | List all (paginated)     | Admin only   |
| GET    | /api/certificates/stats               | Dashboard stats          | Admin only   |
| GET    | /api/certificates/:certificateId      | Get single certificate   | Public       |
| GET    | /api/certificates/:certificateId/download | Download PDF         | Public       |
| DELETE | /api/certificates/:id                 | Delete certificate       | Admin only   |

---

## Environment Variables

| Variable        | Description                          | Example                          |
|-----------------|--------------------------------------|----------------------------------|
| `PORT`          | Backend server port                  | `5000`                           |
| `MONGO_URI`     | MongoDB connection string            | `mongodb://localhost:27017/cert` |
| `JWT_SECRET`    | Secret key for JWT signing           | `a_long_random_secret_string`    |
| `JWT_EXPIRES_IN`| Token expiry duration                | `7d`                             |
| `NODE_ENV`      | Environment                          | `development` or `production`    |
| `CLIENT_URL`    | Frontend origin (for CORS)           | `http://localhost:5173`          |

---

## Excel Template

Download the template from the Upload page, or manually create a `.xlsx` / `.csv` with:

```
CertificateID | StudentName    | Domain          | StartDate  | EndDate
CERT001       | Rahul Sharma   | Web Development | 01-01-2025 | 01-03-2025
CERT002       | Priya Patel    | Data Science    | 15-02-2025 | 15-04-2025
```

---

## Production Deployment Notes

1. Set `NODE_ENV=production` in your environment
2. Use a strong, random `JWT_SECRET` (32+ characters)
3. Use MongoDB Atlas for managed database hosting
4. Deploy backend to Railway, Render, or DigitalOcean
5. Deploy frontend to Vercel or Netlify (set `VITE_API_URL` if not using proxy)
6. Update `CLIENT_URL` in backend env to your frontend domain
7. For Vercel/Netlify, the Vite proxy won't work — update `api.js` baseURL to the deployed API URL

---

## License

MIT
