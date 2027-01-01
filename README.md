# ARCMAIL frontend

React, Vite and Tailwind CSS. Live at https://arcmail-frontend.vercel.app

https://github.com/user-attachments/assets/7ed2deed-dd70-4789-bd8e-e96a0aff418a

    npm install
    npm run dev

Open http://localhost:5173. The backend must run on port 8000.

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/pages` | One file per page: Overview, Ask, All emails, Priority, Categories, Tasks, Replies, Jobs, Rules, Activity, Settings. |
| `src/components` | The parts of the pages. `app` holds what all dashboard pages share, `landing` belongs to the home page. |
| `src/lib` | What has no look: the connection to the backend, the shared state, dates, texts for each step of the agent. |
| `src/data` | The words of the legal pages. They must describe what the code really does. |

While an agent works, the backend sends one line for every step. The pages show these lines as they arrive.

Every push to `main` is deployed by Vercel. There, `vercel.json` sends `/api` to the live backend,
so the browser only ever talks to one address and the login cookie works.
