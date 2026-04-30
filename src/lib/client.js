import { createClient, cacheExchange, fetchExchange } from 'urql';

export const client = createClient({
  url: 'http://localhost:9000/graphql/',
  exchanges: [cacheExchange, fetchExchange],
  requestPolicy: 'network-only',
});
