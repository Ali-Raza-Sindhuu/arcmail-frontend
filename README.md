# ARCMAIL frontend

React, Vite and Tailwind CSS. Live at https://arcmail-frontend.vercel.app

    npm install
    npm run dev

Open http://localhost:5173. The backend must run on port 8000.

Every push to `main` is deployed by Vercel. There, `vercel.json` sends `/api` to the live backend,
so the browser only ever talks to one address and the login cookie works.
