# Backend

The server of the website. It answers everything at the site's address:

- **The website** that `npm run build` writes into `frontend/dist`.
- **The pages that depend on the essays**: each essay (`/blog/<page name>.html`), the list that every page loads (`/blog/posts.js`), and `/sitemap.xml`. They are written from the database for every request, with the frontend's own code, so an essay is in its page's HTML for search engines and link previews.
- **The API** at `/api`, and pictures at `/uploads/blogs/<name>`.

It is written in TypeScript, which Node.js runs directly: there is nothing to compile. Run commands and install packages from the top of the repository; GoDaddy installs only what the top `package.json` lists.

## When there is no database

The server always starts. Without `DB_` settings, or while the database does not answer, visitors get the website as it was built, with the repository's essays, and the API answers 503. An essay that is only in the database also answers 503 then, not 404, so that search engines do not forget it. A database that stops answering is set aside after 5 seconds (the limits are in `src/config/database.ts`), so visitors never wait for it. The server keeps trying and needs no restart.

## API

Every answer is JSON: `{ success, message, data?, timestamp }`. "Studio" means the request needs the header `Authorization: Bearer <token>`.

| Request                                     | Who            | What it does                                                                                        |
| ------------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------- |
| `POST /api/auth/login`                      | anyone         | `{ username, password }` gives a token for seven days. Eight wrong passwords mean a 15-minute wait. |
| `GET /api/auth/me`, `POST /api/auth/logout` | studio, anyone | Who is signed in; signing out (the browser forgets its token)                                       |
| `GET /api/blogs?search=&topic=`             | anyone         | Every essay without its text, newest first                                                          |
| `GET /api/blogs/<number or page name>`      | anyone         | One essay                                                                                           |
| `POST /api/blogs`                           | studio         | Publishes an essay                                                                                  |
| `PUT /api/blogs/<number>`                   | studio         | Changes the fields that are sent                                                                    |
| `DELETE /api/blogs/<number>`                | studio         | Deletes the essay and the pictures only it uses                                                     |
| `POST /api/translate`                       | studio         | Translates `{ title, excerpt, content }` into the language `to` (`te` or `en`), and saves nothing   |
| `POST /api/upload`                          | studio         | Keeps the picture in the form field `image`: JPEG, PNG, WebP or GIF, up to 15 MB                    |

The fields of an essay are in `src/models/Blog.ts`. The Telugu is in `title`, `excerpt`, `content` and `author_name`; the English has the same names with `_en`. `written_in` says which of the two the author wrote (`te` or `en`); the other one is its translation. `content` is a TipTap document.

## Database

MySQL 8, or MariaDB. When it starts, the server makes the tables and columns that are missing. It never removes one.

| Table           | What is in it                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------ |
| `blogs`         | The essays                                                                                       |
| `blog_images`   | The pictures. They are here because the host empties the server's disk on every deploy.          |
| `admin_users`   | Studio accounts, with passwords as bcrypt hashes                                                 |
| `essay_imports` | Which of the repository's essays were copied in, so that one deleted in the studio stays deleted |

To keep pictures in Cloudflare R2 or AWS S3 instead, set the `STORAGE_` settings. Pictures there are not deleted with their essay.

## Folders

| Path                              | What is in it                                                                            |
| --------------------------------- | ---------------------------------------------------------------------------------------- |
| `server.js`                       | Starts everything. GoDaddy runs this file.                                               |
| `.env.example`                    | Every setting, with an explanation. Copy it to `.env` on your own computer.              |
| `compose.yaml`                    | The MySQL database for your own computer                                                 |
| `src/app.ts`                      | Which address is answered by what                                                        |
| `src/config/`                     | Reading the settings, and connecting to the database                                     |
| `src/routes/`, `src/controllers/` | The API's addresses, and what each one does                                              |
| `src/middleware/`                 | Checking who is signed in, and turning errors into answers                               |
| `src/services/`                   | Essays, translation, accounts, pictures, checking what was sent, and the website's files |
| `src/scripts/createAdmin.ts`      | `npm run admin:create`                                                                   |
| `test/`                           | Tests                                                                                    |

`test/database.test.ts` runs only when it is given a database that it may empty; the top of that file says how.
