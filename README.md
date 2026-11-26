# 🌐 Whisper World - Admin Portal (Vercel Frontend)

Standalone Admin Control Dashboard for **Whisper World** (Espionage RPG & Zero-Knowledge E2EE Messaging).

This project is completely decoupled from the Godot client and Python backend, allowing you to deploy it to **Vercel** with **zero build configuration**.

---

## 🚀 How to Deploy to Vercel (2 Easy Methods)

### Method 1: Deploy with GitHub (Recommended & Simplest)

1. **Create a new GitHub Repository** on your GitHub account (e.g. `whisper-world-admin`).
2. Push the files in this folder (`admin-portal`) to that repository:
   ```bash
   cd admin-portal
   git init
   git add .
   git commit -m "Initial commit of Whisper World Admin Portal"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/whisper-world-admin.git
   git push -u origin main
   ```
3. Go to [Vercel Dashboard](https://vercel.com/new).
4. Select **Import Git Repository** and choose `whisper-world-admin`.
5. Keep default settings (Framework Preset: **Other**) and click **Deploy**.
6. **Done!** Your admin hub will be live at `https://whisper-world-admin.vercel.app` (or your custom domain) within 15 seconds!

---

### Method 2: Deploy Instantly via Vercel CLI

If you have Node.js and Vercel CLI installed:
```bash
# 1. Open a terminal in this folder
cd admin-portal

# 2. Deploy directly
npx vercel
```
Follow the interactive prompts:
- Set up and deploy? **Yes**
- Which scope? Select your personal or team account.
- Link to existing project? **No**
- What's your project's name? `whisper-world-admin`
- In which directory is your code located? `./`
- Want to modify these settings? **No**

To deploy to production:
```bash
npx vercel --prod
```

---

## ⚙️ Backend Connection

By default, the Admin Portal connects directly to your live Railway cloud server:
- **Default Backend**: `https://game-production-a62372b9.up.railway.app`

### Changing the Backend URL:
- You can change the backend URL directly in the top navigation bar at any time by clicking the **"⚙ API: ..."** pill.
- The new URL is securely persisted in your browser's `localStorage`.
- You can reset it to Railway Cloud with 1 click.

---

## 🛠 Features

1. **Player Account Creation**:
   - Create player accounts with instant login credentials (`player_id`, `password`, `display_name`).
   - 🎲 **Randomize button**: Generates undercover agent codenames (e.g., *Agent Phoenix*, *Agent Cipher*).
   - **Auto-friendship**: Automatically links new players as accepted friends with existing players so they can immediately exchange secret messages in-game.
   - **One-click copy card**: Formats login details ready to paste directly into WhatsApp or SMS.

2. **Live In-Game Broadcast (Speech Bubble Alert)**:
   - Send live alerts and dispatch orders to all connected players in the game world via real-time WebSockets.

3. **Over-The-Air (OTA) Updates Manager**:
   - Inspect active `.pck` resource packs (`patch_v1.0.1.pck`).
   - Publish new patch version strings and release notes.
   - Test live version responses directly with the **Test API** button.

4. **Registered Players Directory**:
   - Live status indicator (Active in Town vs Offline).
   - Display player credentials and pending secret envelope count.
   - Copy individual player credentials or delete accounts with 1 click.

---

## 💻 Running Locally (Optional)

You can run this project locally without any dependencies:
- Simply double-click `index.html` in your browser!
- Or run a local dev server:
  ```bash
  npx serve .
  ```
  Open `http://localhost:3000`.
