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
- Two-query pattern for mutations that need existence checks (`findUnique` then `update/delete`) — simpler than catching Prisma's `P2025` error; the perf cost is negligible at this scale

## Known tradeoffs
- No pagination on `tasks`: unbounded list fine at this scale; would add cursor-based paging at real scale
- No index on `completed`: premature without real query patterns to justify it 
- SQLite for zero-setup; Postgres would be the prod choice