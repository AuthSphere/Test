# AuthSphere Test

End-to-end SDK integrity and integration test app for [`@authsphere/sdk`](https://github.com/AuthSphere/SDK) (`v1.1.7+`) — covers all 8 OAuth providers (Google, GitHub, Discord, GitLab, LinkedIn, Microsoft, Twitch, Bitbucket), local auth, OTP verification & resend, React `<AuthSphereProvider>` / `useAuth()`, protected dashboard sessions, and live `fetchWithAuth('/sdk/userinfo')` checks against the Cloudflare Workers backend.

## Setup

```bash
npm install
cp .env.example .env   # fill in your keys from https://authsphere.pages.dev
npm run dev
```

Register `http://localhost:5173/callback` in your AuthSphere project's Redirect URIs and add `http://localhost:5173` to Allowed Origins.

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_AUTHSPHERE_PUBLIC_KEY` | Yes | Project public key |
| `VITE_AUTHSPHERE_PROJECT_ID` | Yes | Project MongoDB ObjectId |
| `VITE_AUTHSPHERE_BASE_URL` | No | Backend base URL (defaults to `https://authsphere-backend.madhavsemwal9.workers.dev`) |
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
