# AuthSphere Test

End-to-end SDK integrity and integration test app for [`@authsphere/sdk`](https://github.com/AuthSphere/SDK) — covers OAuth (Google, GitHub, Discord), local auth, OTP verification, protected dashboard sessions, and live `fetchWithAuth` checks.

## Setup

```bash
npm install
cp .env.example .env   # fill in your keys
npm run dev
```

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_AUTHSPHERE_PUBLIC_KEY` | Yes | Project public key |
| `VITE_AUTHSPHERE_PROJECT_ID` | Yes | Project MongoDB ObjectId |
| `VITE_AUTHSPHERE_BASE_URL` | No | Backend base URL (defaults to `http://localhost:8000`) |
| `PROOFLINE_TOKEN` | CI / checks | Token for `proofline:check` / `proofline:list` |
| `PROOFLINE_ORGANIZATION_ID` | CI / checks | Proofline organization ID |
| `PROOFLINE_BASE_URL` | No | Defaults to `https://proofline.sh` |

## Scripts

- `npm run dev` — Start Vite dev server
- `npm run build` — Type-check (`tsc -b`) and build production bundle
- `npm run preview` — Preview built bundle locally
- `npm run proofline:check` — Wait for a Proofline review (pass a review ID as argument)
- `npm run proofline:list` — List reviews needing attention

## Stack

Vite + React 19 + TypeScript + Tailwind CSS v4
