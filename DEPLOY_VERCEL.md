Deployment to Vercel (quick guide)

This project is a Vite + React static app. There are two easy ways to deploy to Vercel:

A) Web UI (recommended)
1. Create a GitHub repository and push your project:

```bash
cd C:\Users\layme\MI_APP
git init
git add .
git commit -m "Initial commit"
# create repo on GitHub and add remote, e.g.:
git remote add origin https://github.com/<your-username>/mi_app.git
git branch -M main
git push -u origin main
```

2. Go to https://vercel.com/new and connect your GitHub account.
3. Select the repository and accept the defaults. Vercel will use:
   - Framework Preset: `Other`
   - Build Command: `npm run build`
   - Output Directory: `dist`

4. Deploy. Vercel provides an HTTPS URL (production) and automatic redeploys on push.

B) Vercel CLI (fast)
1. Install the Vercel CLI:

```bash
npm i -g vercel
```

2. From the project folder run:

```bash
vercel login
vercel
```

Follow interactive prompts. For first deploy choose "yes" to link to a new project.

Notes & tips
- If you use the Vercel web UI, the provided `vercel.json` config already sets the static build to use `dist` output.
- After the site is deployed over HTTPS, geolocation will work reliably on mobile browsers (no ngrok needed).
- To allow long-term server features (syncing data across users) you'd add a backend (serverless functions or external DB). I can help add that next.

If you want, I can:
- Create a `README.md` commit and push on your behalf (you must provide GitHub access or run the commands locally).
- Walk you through the Vercel web UI step-by-step.
- Deploy using the Vercel CLI if you run the `vercel` command and paste the prompts here.
