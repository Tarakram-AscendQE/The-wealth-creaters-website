# The Wealth Creaters website

The website of The Wealth Creaters (thewealthcreaters.org), in Telugu and English. It is built with React, TypeScript, and Tailwind CSS, and every page is written as plain HTML when it is built. A Node.js server in `backend/` serves the result on GoDaddy Node.js Hosting. The team writes and publishes essays in the studio, at `/blog-admin/`; they are kept in a MySQL database.

- `frontend/` is the website and the studio's screens.
- `backend/` is the server: the website, the essays database, signing in, and pictures. See [backend/README.md](backend/README.md).
- The top folder holds what GoDaddy reads: `package.json`, `package-lock.json`, and `.npmrc`. Run every command in this file from there, including `npm install` for a new package: GoDaddy installs only what the top `package.json` lists.

- **Taking the site live, launch day, essays:** sections 1 to 6. Start with "Turn the studio on" in section 1.
- **Working on the code:** sections 7 to 9.

---

## 1. Put it online

### GoDaddy Node.js Hosting

GoDaddy takes the code from this GitHub repository. On every deploy it installs the packages in `dependencies`, runs `npm run build`, then runs `npm start`, which starts `backend/server.js` on the port GoDaddy gives in `PORT`.

**Set it up once**

1. In GoDaddy Node.js Hosting, create an app and connect it to this repository, branch `main`.
2. If it asks, enter the build command `npm run build`, the start command `npm start`, and Node.js 22.22 or newer. The website itself needs no environment variables; the studio does (below).
3. Deploy, and open the address GoDaddy gives the app. Check that each of these loads:
   - `/` (home; before the launch moment it shows the countdown)
   - `/start-here/`, `/subjects/`, `/shows/`, `/our-word/`, `/events/` (the pages in the menu)
   - `/blog/` (essays)
   - `/blog-admin/` (the studio, once it is turned on)
   - `/blog/compose.html` (composer)
   - `/#stage` (launch-event mode, section 3)
   - a made-up address such as `/nope` (the "page not found" page)
4. Do the checklist in section 6.
5. Connect the domain `thewealthcreaters.org`, publish, and check that it opens over `https://`.

**Turn the studio on**

Without a database the website works, shows the essays kept in this repository, and nobody can sign in to the studio. To turn it on:

1. GoDaddy gives each Node.js app its own MySQL database and sets the `DB_` names below itself. Do not enter them; only check, if the dashboard shows them, that they are there.
2. In the app's environment variables, add the other names below.

   | Name                                                      | Value                                                                                                                                                                                 |
   | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | The database's details, set by GoDaddy. On another host, use a database that no other website uses.                                                                                   |
   | `DB_SSL`                                                  | Not needed on GoDaddy: a database on another machine is reached encrypted anyway. `verify` also checks the database's certificate (with `DB_SSL_CA`), and `off` turns encryption off. |
   | `JWT_SECRET`                                              | A long random text that nobody knows. To make one: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Changing it signs everyone out.                        |
   | `STUDIO_ADMIN_USERNAME`, `STUDIO_ADMIN_PASSWORD`          | The first studio account. The password needs at least 8 characters.                                                                                                                   |
   | `STUDIO_ADMIN_USERNAME_2`, `STUDIO_ADMIN_PASSWORD_2`      | The second studio account, if there is one.                                                                                                                                           |

3. Deploy again. The server makes its tables and copies the repository's essays into the database. The log then says "The essays database is ready."
4. Sign in at `/blog-admin/`.

Accounts can also be added in the database itself instead of the `STUDIO_ADMIN_` names, with GoDaddy's SQL editor, once the tables are there. The table keeps a bcrypt hash, never the password: `node -e "console.log(require('bcryptjs').hashSync('the password', 12))"` in this folder makes one.

```sql
INSERT INTO admin_users (username, password_hash) VALUES ('name in small letters', 'the hash');
```

GoDaddy's preview and the published website use the same database, so an essay written in the preview's studio is on the real website too.

Never write these values in this repository: it is public. Ask GoDaddy how the database is backed up, because the essays written in the studio are only there.

**Change something later.** Commit the change to `main`; GoDaddy then deploys the new version. If the dashboard asks you to publish it, do so. Small changes, such as the settings in section 2, can be made on the GitHub website: open the file, press the pencil, and commit. Files cannot be edited on GoDaddy itself: every deploy builds the site again from the repository.

**Keep these as they are,** because GoDaddy depends on them: `main`, `scripts.build`, and `scripts.start` in the top `package.json`; `package-lock.json` and `.npmrc` beside it; and the build's packages (`vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`) in its `dependencies`, since GoDaddy does not install `devDependencies`. The full rules are in GoDaddy's [deploy contract](https://github.com/godaddy/nodejs-hosting-agent-skill/blob/main/skills/godaddy-nodejs-hosting/contract.md).

**If a deploy fails,** run what GoDaddy runs in a fresh copy of the repository, and read the first error:

```bash
npm ci --omit=dev && npm run build && npm start
```

### Any other host

A host that runs Node.js works the same way. For a host that only serves files, there is no studio: run `npm ci` and `npm run build`, then upload the **contents** of `frontend/dist/site/` to the web root. Set it to answer unknown addresses with `/404.html`, and to send `Cache-Control: no-cache` for `.html` files, `config.js`, `posts.js`, `app.js`, and `app.css`, whose names never change. If the host keeps `.js` and `.css` files longer than that, visitors still get the current ones: every page loads them at an address that changes when the file does. That address is made by the build, so on such a host a settings change needs a build and a deploy, not just a new `config.js`.

### What visitors' browsers load

The pages load three font families from Google Fonts, and nothing else from outside. There are no cookies and no analytics. The browser remembers a few things on the person's own device only: the chosen language, that the launch film has been seen, and (in the composer and the studio) the author name last used. The studio also remembers who is signed in, until the browser tab is closed.

## 2. Settings: `assets/config.js`

All settings are in one plain file, `frontend/public/assets/config.js`. Change it, commit to `main`, and the change goes live with the next deploy (section 1). On launch day, make changes early enough for the deploy to finish.

| Setting                               | What it does                                                                                                                                                                                                                                                                                             |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `previewMode`                         | `true` is for review: it shows the Preview ribbon and the dotted "Sample" tags, **and lets anyone skip the launch countdown**. `false` is live: no ribbon, no tags, and the countdown cannot be skipped. Do the checklist in section 6, then set it to `false` **before the public can reach the site**. |
| `links.youtube`, `links.whatsapp`     | Every Subscribe and WhatsApp button on every page uses these. While empty, a button shows a short "link not added yet" notice.                                                                                                                                                                           |
| `contact.phone`, `.email`, `.address` | Shown in the footer. Empty values are left out.                                                                                                                                                                                                                                                          |
| `formEndpoint`                        | Where the event-interest form sends its data (section 5).                                                                                                                                                                                                                                                |
| `launch.at`                           | The launch moment, India time. **It is set to 1:00 pm on Sunday 27 December 2026.** The time runs from `00:00` to `23:59`, so 1:00 pm is `13:00`.                                                                                                                                                        |
| `launch.gate`                         | `true`: before `launch.at`, visitors see a countdown instead of the site. `false`: no countdown.                                                                                                                                                                                                         |
| `launch.style`                        | Opening of the launch film: `"lamp"`, `"bell"`, or `"sunrise"`.                                                                                                                                                                                                                                          |
| `launch.sound`                        | Soft chimes when a person taps to start the film.                                                                                                                                                                                                                                                        |
| `launch.showUntil`                    | First-time visitors see the film up to the end of this day, India time.                                                                                                                                                                                                                                  |
| `siteUrl`                             | The public address. The composer writes it into the sharing details of each essay page. If the address changes, also change `SITE_DOMAIN` in `frontend/src/constants/site.ts`, which the build uses.                                                                                                     |

## 3. Launch day

**The film.** The four rising bars inside the TWC shield stand for the four services. The film brings up each bar with its service name, gathers the bars into the mark, sends the arrow up, closes the shield, then shows the name and the four services before lifting to reveal the site. It runs about twelve to fourteen seconds from the tap and can always be skipped. A visitor who does not tap waits about four seconds before it starts on its own.

**Three openings** (choose one in `launch.style`):

- **lamp**: four lamps are lit, one for each service. Closest to a traditional inauguration.
- **bell**: an opening bell rings four times, as at a stock-exchange listing.
- **sunrise**: the sun rises behind the bars. No tap needed.

**What visitors see**

- Before `launch.at` (if `launch.gate` is `true` and `previewMode` is `false`): the name, the date, a live countdown, and a Telugu/English switch. Essay addresses lead back to the countdown. When it reaches zero the film starts on its own.
- After `launch.at`: the film plays once, on a person's first visit, until `launch.showUntil`. Returning visitors go straight to the site. Anyone can replay it from the footer link or at `/#launch`.
- Visitors whose device is set to reduce motion are not shown the film automatically; for them the countdown simply opens the site.

**At the launch event (projector or big screen)**

1. Open `https://thewealthcreaters.org/#stage` and put the browser in full screen (F11).
2. The screen waits. Nothing starts by itself.
3. The chief guest taps the gold button, or presses **Enter** or **Space**. The film plays with sound and then the site appears.
4. Before starting, keys **1**, **2**, **3** switch between lamp, bell, and sunrise. **Esc** skips.

`/#stage` works at any time, including before the public countdown ends, so you can rehearse. Rehearsals do not use up a device's "first visit".

**Timing the tap.** If the guest taps before `launch.at`, the stage screen shows the home page, but a reload, the essays, and everyone else still get the countdown until `launch.at`. Set `launch.at` to the planned moment of the tap, or a minute earlier, so the public countdown and the stage finish together.

**The countdown depends on each visitor's own device clock.** It is a curtain, not a lock: the site is public as soon as it is deployed. If the site must not be reachable at all before the event, deploy it only at launch time.

## 4. Essays

Each essay can be read in Telugu and in English; the reader switches with the language buttons in the header. The team writes it in one of the two, and the studio translates it into the other. Both are saved: the website shows what is saved and translates nothing itself. When there is no English yet, the English view says that a translation is on its way and shows the Telugu text.

**To publish an essay**

1. Open `/blog-admin/` on the site and sign in. The address is not linked from the website.
2. Press **New essay**. Write or paste the title and the essay, under **English** or **తెలుగు**. A text on the wrong side is moved to its own.
3. Press the other language. The title, the text and the summary are translated, and headings, lists, links and bold words stay in place. Read the translation through and correct it: automatic translation makes mistakes with names and sayings, and in Telugu it writes చిట్కా where this site says టిప్. If you change the first text afterwards, **Publish** puts the change into the translation too and shows it first; your corrections in the other paragraphs stay. When one language is missing, **Publish** makes it and shows it first; press **Publish** again when you have read it.
4. Choose the subject and, if there is one, a cover picture. The date, the author, the page name and the summary are under **More settings**; they fill themselves in, but an essay that is published in Telugu only needs a page name. The cover shows at the top of the essay, in the list of essays, and when the link is shared. Without one, the essay's card on the Essays page and in the studio shows the heading in its place. Pictures are made smaller before they are uploaded.
5. Press **Preview** to see the essay as readers will, and then **Publish**. It is on the website straight away: on its own page, the Essays page, the home page (the three newest), and in `sitemap.xml`.

**To change an essay,** press **Edit** in the list of essays, and change it in one language, whichever you like. **Save changes** then puts the same change into the other language and opens it. Only the title, paragraphs and list items you changed are translated; the others stay as they are. Read it through, correct it if needed, and press **Save changes** again: only then is it on the website. If you only corrected a spelling, press **Put the earlier Telugu back** (or English) first. When you changed both languages yourself, the studio asks which one is right, or whether to keep both. A summary that was made from the first lines is made again; one that a person wrote stays.

**Delete** removes an essay, with its pictures. Deleting cannot be undone. Changing the page name of an essay breaks the links that people have already shared.

**The translation** comes from Google Translate, through the package `google-translate-api-x`. It is free and needs no account, but it is not an official Google service: Google can limit or block it, and the text of the essay is sent to Google. When it does not answer, the studio says so; the other language can be written by hand, or the essay published in Telugu only. Essays that are already published are not affected, because both languages are saved. To use a paid service with a contract instead, replace `translateWithGoogle` in `backend/src/services/translator.ts`.

**More studio accounts.** With a terminal that reaches the database, run `npm run admin:create -- <username>`; it asks for a password. The same command gives an existing account a new password. On GoDaddy, add the next pair, `STUDIO_ADMIN_USERNAME_3` and `STUDIO_ADMIN_PASSWORD_3`, and deploy again. To change a password there, change its setting. Removing a pair does not remove the account.

**The subject filter and search.** The Essays page has a button for each subject that has at least one essay: stock markets, personal finance, real estate, careers. Each choice has its own address, for example `/blog/?subject=real-estate`. The search looks in titles, summaries, authors and subjects, in both languages. The list shows six essays at a time.

**The essays in this repository** (`frontend/src/content/essays/`) are what the website shows without a database. The server copies each one into the database once. After that the studio's version counts: changing or deleting the file no longer changes the website.

**Without the studio.** The earlier way still works, for a host without a database: `/blog/compose.html` makes the essay's page as a file, `npm run essay:add -- ~/Downloads/gold-and-chits.html` adds it to the repository, and the next deploy publishes it.

**The sample essay.** `why-we-give-no-tips` is a sample. Open it in the studio and save it to approve it as TWC's own opening piece, or delete it there.

## 5. Event-interest form

The form checks the name, a 10-digit Indian mobile number, the city, and the consent box. It sends data only when `formEndpoint` is set. It then sends one JSON POST:

```json
{
  "name": "...",
  "phone": "9XXXXXXXXX",
  "city": "Hyderabad",
  "interest": "Stock markets",
  "language": "te",
  "consent": true,
  "source": "thewealthcreaters.org"
}
```

Any service that accepts a JSON POST from a browser on another domain (CORS) and answers with a 2xx status works: Formspree, Basin, a small serverless function, or your CRM's webhook. The form reports success only when the server answers OK. People are giving a phone number with consent for event messages only; store and use it accordingly.

## 6. Checklist before setting `previewMode: false`

Turning preview off hides every "Sample" tag, so whatever is still a sample will read as fact.

- [ ] `links.youtube` and `links.whatsapp` are filled in and open the right channels.
- [ ] `contact` details are filled in.
- [ ] `launch.at` is the real launch time; `launch.style` is chosen.
- [ ] Show titles and the weekly schedule (`frontend/src/content/shows/shows.ts`) are confirmed or edited. They are working titles. The example questions under each show, in the same file, fit the show.
- [ ] The city list (`frontend/src/content/events/events.ts`) is confirmed or edited.
- [ ] The eight promises in "Our word" (`frontend/src/content/pledge/pledge.ts`) are approved by the founders, including the line under each one on how a visitor can check it.
- [ ] The text written for the separate pages is approved: `frontend/src/content/start/`, `subjects/`, `shows/`, `pledge/`, `events/`, and `pageLinks.ts`. It explains the topics the site already named (RERA, insurance, loans and others); have someone who knows each subject read it.
- [ ] Promise 8 and the "How do you make money?" answer say TWC will publish its sources of income on the site before the first show. Either add that information, or edit both.
- [ ] Two claims are true: "every show is free on YouTube" and "no money taken for jobs".
- [ ] The sample essay is approved or removed.
- [ ] `formEndpoint` is set, or the team accepts that the form does not send yet.
- [ ] A Telugu editor has read the Telugu text once, including the new "page not found" and "page could not be shown" messages in `frontend/src/content/messagePages.ts`.
- [ ] The home page, an essay, and the launch film have been checked on a phone.

---

## 7. Work on the code

You need Node.js 22.22 or newer.

```bash
npm ci               # install
npm run dev          # development server at http://localhost:5173
npm run build        # build into frontend/dist/site
npm start            # run the server as GoDaddy does, at http://localhost:5000
npm run check        # formatting, lint, types, unit tests and build, for both folders
```

**With the studio.** Copy `backend/.env.example` to `backend/.env` and fill in `DB_PASSWORD` and `JWT_SECRET`. Then, with [Docker](https://docs.docker.com/get-docker/) installed:

```bash
npm run db:start                  # a MySQL database on this computer (npm run db:stop stops it and keeps the essays)
npm run build                     # the server writes essay pages with the built website
npm run admin:create -- myname    # the first studio account; asks for a password
npm run dev:backend               # the server, at http://localhost:5000
npm run dev                       # in a second terminal: http://localhost:5173/blog-admin/
```

| Folder                                                                                          | What is in it                                                                                                                                                    |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend/public/`                                                                              | Files copied as they are: `assets/config.js`, pictures, `robots.txt`                                                                                             |
| `frontend/src/pages/`, `frontend/src/layouts/`, `frontend/src/routes/`                          | One component per page, the shared frame around them, and addresses with their titles and descriptions                                                           |
| `frontend/src/components/`                                                                      | `common`, `layout`, `icons`, and one folder per page or area: `home`, `start`, `subjects`, `shows`, `essays`, `pledge`, `events`, `composer`, `studio`, `launch` |
| `frontend/src/content/`                                                                         | **All the words**, apart from the code. Each text is a pair: `{ te: "…", en: "…" }`                                                                              |
| `frontend/src/hooks/`                                                                           | State and browser behavior used by components                                                                                                                    |
| `frontend/src/services/`                                                                        | Logic without React: launch film, essays, composer output, form, language, storage                                                                               |
| `frontend/src/utils/`, `frontend/src/constants/`, `frontend/src/types/`, `frontend/src/config/` | Small pure functions, fixed values, types, and the reading of `config.js`                                                                                        |
| `frontend/src/boot/startup.ts`                                                                  | A short script placed in the page head. It sets the language and the countdown before anything is painted                                                        |
| `frontend/src/styles/index.css`                                                                 | Tailwind theme (colors, fonts, breakpoints), base styles, and film animations                                                                                    |
| `backend/`                                                                                      | The server; its folders are described in [backend/README.md](backend/README.md)                                                                                  |
| `frontend/scripts/`                                                                             | Prerendering and `essay:add`                                                                                                                                     |
| `frontend/tests/`                                                                               | Unit tests                                                                                                                                                       |

**Changing the words.** Edit the files in `frontend/src/content/`, always both languages. There is a folder for each page, with one file per section. The menu's labels are in `site.ts`; the links from page to page are in `pageLinks.ts`.

**Things to know before changing the code**

- **Every page is written as HTML at build time**, then React takes over in the browser. The first render must match that HTML, so read anything only the browser knows (settings, date, storage) through `useClientValue`.
- **Both languages are in the page**, and CSS shows one of them. Use `<Bilingual>` for text, and `useLanguage()` only where a single string is needed, such as a label.
- **An essay's text has one renderer,** `frontend/src/components/essays/EssayBody.tsx`. The page and the studio's editor take their look from `essayText.ts` beside it. A new kind of formatting has to be added there, in the editor (`frontend/src/components/studio/textEditor.ts`), and in the backend's list of what it accepts (`backend/src/services/document.ts`).
- **The editor is loaded only by the studio,** so readers never download it. Keep imports from `components/studio` out of other pages.
- **The app's script and style are named after their content,** for example `app-DuXHs4c2.js`, so that a returning visitor never runs an old one. `app.js` and `app.css` are also written, with names that never change: essay pages made by the composer point to them and must survive a rebuild.
- **To add a page:** add its address to `ROUTES` in `frontend/src/constants/routes.ts` (and to `SECTION_PAGES` there, if the countdown and launch film should cover it as they cover the home page), its component in `frontend/src/routes/AppRoutes.tsx`, and its title and description to `PUBLIC_PAGES` in `frontend/src/routes/pageMeta.ts`, which also puts it in the sitemap. For the menu, add it to `NAVIGATION` in `frontend/src/content/site.ts`.
- **Old links keep working.** The start, subjects, shows, promises, scam check, calculator, and events sections used to be on the home page. `MOVED_SECTIONS` in `frontend/src/constants/routes.ts` sends their old addresses, such as `/#scam-check`, to the right page.

## 8. Differences from the original site

This site replaced a hand-written HTML, CSS, and JavaScript site. It keeps the same design, words, addresses, and behavior, except:

- Each option in the menu has a page of its own, with more on it. The original showed them all as sections of the home page. On phones and tablets a Menu button in the bottom bar opens the same menu.
- On the countdown and the film, the language switch marks the language in use. The original always marked Telugu.
- Essays can have a cover picture, more kinds of formatting, a search, and links to read next, and the team publishes them in the studio.
- There is a "page not found" page and a message if a page fails to load.
- Essay pages name their own address as the canonical one for search engines.

## 9. Known limits

- **One address for both languages.** The switch happens in the browser. Search engines will mainly index the Telugu text. Separate English addresses are a later improvement.
- **Hero picture.** `frontend/public/assets/hero-elephant.jpg` was enlarged from a 1600-pixel banner and is slightly soft on large screens. Replace it with a crop of the original artwork (same shape, about 1456 × 530 or larger) under the same name.
- **Sharing picture.** `frontend/public/assets/og-image.jpg` is what WhatsApp and social apps show when a link is shared. Replace it under the same name if a better one exists.
- **Essays are published at once.** The studio has no drafts and no scheduling: keep an unfinished essay in a document until it is ready. A date in the future does not hold an essay back.
- **Every studio account can do everything,** including deleting. There is one kind of account.
