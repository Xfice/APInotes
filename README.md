<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Notes API (NestJS + MongoDB + Google OAuth)

Secure RESTful CRUD API for a note-taking app. Auth via Google OAuth; API access via JWT (Bearer or HTTP-only cookie). Includes validation, authorization, Swagger docs, and e2e tests.

### Tech Stack
- Node.js (LTS), NestJS, TypeScript
- MongoDB (Mongoose)
- Passport Google OAuth 2.0, JWT
- Jest + Supertest, mongodb-memory-server
- Swagger for API docs

### Quick Start
1) Install deps
```bash
npm install
```

2) Configure environment
Create a `.env` (or export vars) based on `env.sample`:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/notes_api
JWT_SECRET=change_me
JWT_EXPIRES_IN=7d
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/redirect
FRONTEND_URL=http://localhost:3000
```

3) Run
```bash
npm run start:dev
```
App: http://localhost:3000
Docs: http://localhost:3000/docs

### Google OAuth Setup
1) Go to Google Cloud Console → Credentials → Create OAuth client ID (Web application).
2) Authorized redirect URI must include your callback, e.g.
   - http://localhost:3000/auth/google/redirect
3) Put the generated Client ID/Secret in your env.

### Auth Flow
- Start: GET `/auth/google`
- Callback: GET `/auth/google/redirect`
  - On success, server returns `{ token }` and also sets an HTTP-only `jwt` cookie.
- Use either:
  - `Authorization: Bearer <token>` header, or
  - rely on the `jwt` cookie (same-site lax) for browser calls.

### Endpoints
- POST `/api/notes` — create note
- GET `/api/notes` — list notes (owner only). Optional `page`, `limit` query params
- GET `/api/notes/:noteId` — get one (owner only)
- PUT `/api/notes/:noteId` — update (owner only)
- DELETE `/api/notes/:noteId` — delete (owner only)

All `/api/notes` endpoints require JWT (Bearer or cookie).

### Validation & Error Handling
- DTOs use `class-validator` with global `ValidationPipe` (whitelist + forbid).
- Authorization checks ensure only owners can modify/delete their notes.
- Errors return appropriate HTTP status codes (400/401/403/404).

### Testing
```bash
npm run test:e2e
```
Runs against an in-memory MongoDB instance. Tests sign a JWT and exercise CRUD endpoints.

### Bonus Features Included
- Pagination (`page`, `limit`) for list endpoint
- Optional `tags: string[]` on notes

### Project Scripts
```bash
npm run start        # prod
npm run start:dev    # dev with watch
npm run test         # unit tests
npm run test:e2e     # e2e tests
```

### Folder Structure (key parts)
- `src/auth` — Google & JWT strategies, guards, controller, service
- `src/notes` — DTOs, schema, controller, service
- `src/users` — schema, service

