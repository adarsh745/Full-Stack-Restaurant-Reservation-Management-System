# Deployment Guide

This guide will walk you through deploying your **Full-Stack Restaurant Reservation System** to the web. We will use:

-   **Frontend**: [Vercel](https://vercel.com) (Free & Fast)
-   **Backend**: [Render](https://render.com) (Free Tier available)
-   **Database**: [MongoDB Atlas](https://www.mongodb.com/atlas) (Free Tier)

---

## 1. Prerequisites

Ensure your project is pushed to GitHub (you have already done this!).
Repo: `https://github.com/adarsh745/Full-Stack-Restaurant-Reservation-Management-System`

---

## 2. Deploy Backend (Node.js/Express) to Render

1.  **Sign Up/Login** to [Render](https://dashboard.render.com/).
2.  Click **New +** and select **Web Service**.
3.  Connect your GitHub account and select your repository: `Full-Stack-Restaurant-Reservation-Management-System`.
4.  **Configure the Service**:
    *   **Name**: `reservation-system-backend` (or unique name)
    *   **Region**: Closest to you (e.g., Singapore, Frankfurt, Oregon)
    *   **Branch**: `main`
    *   **Root Directory**: `backend` (Important! Check this)
    *   **Runtime**: `Node`
    *   **Build Command**: `npm install`
    *   **Start Command**: `npm start`
5.  **Environment Variables** (Scroll down to "Advanced" or "Environment Variables"):
    Add the following keys and values from your local `.env` file:
    *   `MONGO_URI`: (Your MongoDB Connection String from Atlas)
    *   `JWT_SECRET`: (Your secret key)
    *   `NODE_ENV`: `production`
    *   `PORT`: `5000` (Optional, Render assigns one automatically, but good to have)
6.  Click **Create Web Service**.
7.  **Wait for Deployment**: It might take a few minutes. Once done, you will see a URL like `https://reservation-system-backend.onrender.com`. **Copy this URL.**

---

## 3. Deploy Frontend (React/Vite) to Vercel

1.  **Sign Up/Login** to [Vercel](https://vercel.com).
2.  Click **Add New...** -> **Project**.
3.  Import your GitHub repository: `Full-Stack-Restaurant-Reservation-Management-System`.
4.  **Configure Project**:
    *   **Framework Preset**: `Vite` (Should be detected automatically)
    *   **Root Directory**: Click "Edit" and select `frontend`.
5.  **Environment Variables**:
    *   **Name**: `VITE_API_URL`
    *   **Value**: Paste your **Backend URL** from Step 2 (e.g., `https://reservation-system-backend.onrender.com`)
    *   *Note: Do not add a trailing slash `/` at the end.*
6.  Click **Deploy**.
7.  Vercel will build your site. Once finished, you will get a production URL (e.g., `https://reservation-system-frontend.vercel.app`).

---

## 4. Final Configuration

1.  **Update Backend CORS (Optional but Recommended)**:
    *   If you encounter CORS errors, you might need to restrict allowed origins in your backend.
    *   Open `backend/server.js` and update `app.use(cors())` to:
        ```javascript
        app.use(cors({
          origin: ['https://your-frontend-url.vercel.app'],
          credentials: true
        }));
        ```
    *   For now, the default `app.use(cors())` allows all origins, which is fine for testing but less secure.

2.  **Test the Live Site**:
    *   Open your Vercel URL.
    *   Try to Register/Login.
    *   Create a reservation.
    *   Check if data persists.

---

## Troubleshooting

-   **White Screen on Frontend**: Check the browser console (F12). If you see 404 errors for assets, ensure "Root Directory" was set to `frontend` in Vercel.
-   **API Connection Error**:
    *   Check if `VITE_API_URL` is set correctly in Vercel.
    *   Check if the Backend on Render is "Live".
    *   Check Network tab in browser dev tools to see where requests are going.
-   **MongoDB Connection Error**: Ensure your MongoDB Atlas IP Access List includes `0.0.0.0/0` (Allow Access from Anywhere) so Render can connect.

---

**Happy Hosting! 🚀**
