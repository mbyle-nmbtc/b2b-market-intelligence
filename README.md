# B2B Market Intelligence

A responsive React + Vite starter for a B2B market research dashboard.

## Included

- Six industry workspaces: AI Data Centers, Drones, Autonomous Driving, Humanoid Robotics, New Mobility, and Aerospace.
- Five consistent research categories across every industry.
- Industry-specific suggested research prompts.
- Research notes, sources, findings, and follow-up fields.
- Browser-local draft storage and JSON export.
- Netlify build configuration.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build for deployment

```bash
npm run build
```

The production site is generated in `dist/`.

## Deploy with Netlify

1. Push this repository to GitHub.
2. In Netlify, choose **Add new site → Import an existing project**.
3. Choose GitHub and select `b2b-market-intelligence`.
4. Netlify should detect the settings from `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Deploy the site.

## Important prototype limitations

- Research drafts are saved in the browser's local storage on the current device and browser only.
- Drafts are **not shared** with other employees or synchronized across devices.
- The initial site has no employee login, shared database, or AI research integration.
- A public Netlify URL is accessible to anyone who has the link. Do not enter confidential or proprietary company information until access controls and shared storage have been implemented.

The project is intentionally structured so a shared database, authentication, and server-side AI integration can be added in a later phase.