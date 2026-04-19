# Simple Task List API

GraphQL CRUD API for managing tasks. Built with Yoga, Pothos, Prisma 7, SQLite.

## Stack

TypeScript, Node.js, Pothos, Yoga, Prisma, Zod

## Set Up

```
git clone <repo-url>
cd Simple-Task-List-API
npm install
npx prisma migrate dev
npm run dev
```

GraphiQL available at http://localhost:4000/graphql.

## Operations 

- `tasks(completed: Boolean)`: list tasks, optionally filtered by completion status
- `task(id: ID!)`: fetch one task by id
- `addTask(title: String!)`: create a task
- `updateTask(id: ID!, title: String!)`: rename a task
- `toggleTask(id: ID!)`: flip completion
- `deleteTask(id: ID!)`: remove a task

## Design notes

- Zod validation via Pothos's Validation plugin (declarative, not imperative in resolvers)
- DateTime exposed via `graphql-scalars` rather than a raw string
- Custom validation error handler returns `GraphQLError` with `BAD_USER_INPUT` so Yoga doesn't mask Zod errors
- `tasks` uses an optional `completed` arg rather than separate queries, to keep the query type composable
- For mutations that require existence checks, we do a `findUnique` before the write so a missing record becomes a proper `NOT_FOUND` error rather than a raw Prisma exception. `toggleTask` wraps the read and write in a transaction so concurrent toggles don't lose a flip; `updateTask` and `deleteTask` don't need the same treatment because the operations are idempotent under last-write-wins semantics.
- Zod validates every user input with a non-trivial constraint (cuid format, title length/trim). The `tasks(completed)` filter is a plain Boolean with no semantic constraint — GraphQL's schema already enforces the type, and `z.boolean()` would be a tautology (additionally, Pothos's strict arg types reject it). Omitted deliberately.

## Known tradeoffs

- No pagination on `tasks`: unbounded list fine at this scale; would add cursor-based paging at real scale
- No index on `completed`: premature without real query patterns to justify it 
- SQLite for zero-setup; Postgres would be the prod choice