# Recruitment Portal – MERN Stack

A full-stack recruitment portal connecting job seekers and employers. Three roles: **Job Seeker**, **Employer**, and **Admin**.

## Tech Stack

- **Frontend:** React (Vite), TailwindCSS, React Router v6, Axios, React Hook Form, React Hot Toast
- **Backend:** Node.js, Express.js, MongoDB (Mongoose)
- **Auth:** JWT (access + refresh tokens in httpOnly cookie), bcryptjs
- **File upload:** Multer + Cloudinary (resume PDF, profile pictures)
- **Email:** Nodemailer with Gmail SMTP
- **State:** Context API + useReducer

---

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Cloudinary account
- Gmail account (for app password)

---

## Installation

### 1. Clone and install dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Environment variables

**Server (`server/.env`)**

Create `server/.env` from `server/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_min_32_characters_long
JWT_REFRESH_SECRET=your_refresh_secret_min_32_characters
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
EMAIL_USER=youremail@gmail.com
EMAIL_PASS=your_gmail_app_password
CLIENT_URL=http://localhost:5173
```

**Client (`client/.env`)**

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create an account.
2. Create a cluster (free tier is enough).
3. Under **Database Access**, add a user with read/write permissions.
4. Under **Network Access**, add IP `0.0.0.0` (or your IP) so the app can connect.
5. Click **Connect** on the cluster → **Connect your application** → copy the connection string.
6. Replace `<password>` with the user password and set the database name (e.g. `recruitment_portal`) in the URI.
7. Put the full URI in `server/.env` as `MONGO_URI`.

---

## Cloudinary

1. Sign up at [Cloudinary](https://cloudinary.com).
2. In the Dashboard, note **Cloud name**, **API Key**, and **API Secret**.
3. Put them in `server/.env` as `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
4. Resume uploads go to folder `recruitment-portal/resumes` (PDF, max 5MB).
5. Profile/avatar uploads go to `recruitment-portal/avatars` (images).

---

## Gmail app password

1. Use a Gmail account and enable 2-Step Verification in Google Account security.
2. Go to **Security** → **2-Step Verification** → **App passwords**.
3. Create an app password for “Mail” (e.g. “Recruitment Portal”).
4. Put the Gmail address in `EMAIL_USER` and the 16-character app password in `EMAIL_PASS` in `server/.env`.
5. Do **not** use your normal Gmail password; use only the app password.

---

## Run in development

**Terminal 1 – backend**

```bash
cd server
npm run dev
```

Server runs at `http://localhost:5000`.

**Terminal 2 – frontend**

```bash
cd client
npm run dev
```

Frontend runs at `http://localhost:5173`.

Use the app at `http://localhost:5173`. Register as Seeker or Employer; you can create an admin user directly in MongoDB (set `role: 'admin'` on a user document).

---

## Deploy

### Backend (e.g. Render)

1. Create a **Web Service** on [Render](https://render.com).
2. Connect the repo and set:
   - **Build command:** `cd server && npm install`
   - **Start command:** `cd server && npm start`
3. Add all `server/.env` variables in the Render dashboard (including `MONGO_URI`, Cloudinary, Gmail).
4. Set `CLIENT_URL` to your frontend URL (e.g. `https://your-app.vercel.app`).
5. Deploy.

### Frontend (e.g. Vercel)

1. Create a project on [Vercel](https://vercel.com) and connect the repo.
2. Set **Root Directory** to `client`.
3. Add env var: `VITE_API_URL` = your backend API URL (e.g. `https://your-api.onrender.com/api`).
4. Build command: `npm run build` (default). Deploy.

### Post-deploy

- In backend env, set `CLIENT_URL` to the exact Vercel (or frontend) URL.
- Ensure CORS on the server allows that origin (the provided server code uses `CLIENT_URL` for `cors` origin).

---

## API overview

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/refresh`
- **Jobs:** `GET/POST /api/jobs`, `GET/PUT/DELETE /api/jobs/:id`, `GET /api/jobs/employer/myjobs`, `POST /api/jobs/:id/save`
- **Applications:** `POST /api/applications`, `GET /api/applications/my`, `GET /api/applications/job/:jobId`, `PUT /api/applications/:id/status`, `DELETE /api/applications/:id`
- **Users:** `GET /api/users/profile/:id`, `PUT /api/users/profile`, `POST /api/users/upload/resume`, `POST /api/users/upload/avatar`, `GET/DELETE /api/users/admin/users`, `PUT /api/users/admin/users/:id/ban`, `PUT /api/users/admin/users/:id/unban`

---

## Project structure

```
recruitment-portal/
├── client/                 # React Vite frontend
│   ├── src/
│   │   ├── api/            # Axios + API calls
│   │   ├── components/     # common, job, application, dashboard
│   │   ├── context/       # AuthContext, JobContext
│   │   ├── hooks/         # useAuth, useJobs, useDebounce
│   │   ├── pages/         # Home, Jobs, JobDetail, Auth, seeker/, employer/, admin/
│   │   └── utils/
│   └── ...
├── server/
│   ├── config/            # db, cloudinary
│   ├── controllers/       # auth, job, application, user
│   ├── middleware/        # auth, error, upload
│   ├── models/            # User, Job, Application
│   ├── routes/
│   ├── utils/             # sendEmail
│   └── server.js
└── README.md
```

---

## Features

- JWT auth with httpOnly refresh cookie and access token in memory
- Role-based routes (Seeker, Employer, Admin) on frontend and backend
- Resume (PDF) and profile picture upload to Cloudinary
- Job search with filters (type, experience, location, skills) and pagination
- Applications with status flow and email on apply/status change
- Saved jobs for seekers; employer notes on applications
- Dark/light theme; responsive layout; loading skeletons and toasts

---

## License

MIT.
