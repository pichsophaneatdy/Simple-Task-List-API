import { createServer } from 'node:http'
import { createYoga } from 'graphql-yoga'
import { builder } from './builder.js'
import { createContext } from './context.js'
import './schema/task.js'

const yoga = createYoga({
  schema: builder.toSchema(),
  context: createContext,
})

const server = createServer(yoga)

server.listen(4000, () => {
  console.log('GraphQL ready at http://localhost:4000/graphql')
})