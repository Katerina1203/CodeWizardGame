To install dependencies:
```sh
bun install
```

To build the judge sandbox image (required for `/api/judge/submit`):
```sh
bun run judge:build
```

To start Postgres + run migrations:
```sh
bun run db:up
DATABASE_URL=postgres://postgres:postgres@localhost:5432/hono bun run db:migrate
```

To seed the initial judge quests/tests:
```sh
DATABASE_URL=postgres://postgres:postgres@localhost:5432/hono bun run db:seed:judge
```

To run:
```sh
bun run dev
```

open http://localhost:3000
