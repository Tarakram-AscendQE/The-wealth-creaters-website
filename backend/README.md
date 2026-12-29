# Backend

Empty for now. The website in `frontend/` does not need a backend: it is static pages, served by `frontend/server.js`.

When there is backend code:

1. Install its packages from the top of the repository, for example `npm install mysql2`. GoDaddy installs only what the top `package.json` lists, and code in this folder finds them there.
2. Decide how it runs. GoDaddy Node.js Hosting starts one program per app, with `npm start` at the top of the repository. So either `frontend/server.js` also answers the backend's addresses, such as `/api/`, or the backend is a separate app.
3. Keep passwords and keys in environment variables, never in the repository, which is public.
