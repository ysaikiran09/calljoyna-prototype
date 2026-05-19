import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import { typeDefs } from './schema/typeDefs';
import { resolvers } from './resolvers/index';
import { initDB } from './db/index';
import { seedStore } from './db/seed';

dotenv.config();

async function main() {
  initDB();
  seedStore();

  const app = express();
  const server = new ApolloServer({ typeDefs, resolvers });
  await server.start();

  app.use(
    '/graphql',
    cors<cors.CorsRequest>({ origin: 'http://localhost:5173', credentials: true }),
    bodyParser.json(),
    expressMiddleware(server)
  );

  app.get('/health', (_, res) => res.json({ status: 'ok' }));

  const PORT = Number(process.env.PORT) || 4000;
  app.listen(PORT, () => {
    console.log(`GraphQL server ready at http://localhost:${PORT}/graphql`);
  });
}

main().catch(console.error);
