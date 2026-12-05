# GPA & CGPA Calculator

- `npm install`, then `npm run dev` (develop), `npm test`, `npm run build` (output in `dist/`).
- Update courses by editing `data/curriculum.json`.

## Deploy (GitHub Pages)
1. Push to GitHub on the `main` branch.
2. Repo **Settings → Pages → Source: GitHub Actions**.
3. Every push to `main` tests, builds and deploys via `.github/workflows/deploy.yml`.
