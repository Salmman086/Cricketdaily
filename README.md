# CricDaily for Vercel

Extract the ZIP before deploying. Use the directory containing package.json and vercel.json as the project root.

With Node.js 24 and npm installed, open a terminal in that directory and run:

    npx vercel@latest --prod

Sign in with your Vercel account and select the intended project or create a new one. Alternatively, push the extracted files to a GitHub repository and import that repository in Vercel. Use the Vite preset and keep the api directory. No environment variables are needed.

## Verify
Open /?watch=1 without signing in. Check that fixtures appear. Scorer login redirects to the existing CricDaily site. Once scoring starts, check a delivery on the audience page after a few seconds.

## Scope
The frontend and read-only /api/league function run on Vercel. Login, scoring and the database remain on https://cricdaily-dcc-deli.salman237.chatgpt.site and must remain available. This is not a standalone migration. Do not upload dist alone. No login credentials or setup code are included.

## Local build
Run npm ci followed by npm run build. For local API routing use npx vercel dev.
