import { createYoga } from 'graphql-yoga';
import { createServer } from 'node:http';
import plugins from './envelop';
import { genSchema } from './schema';

const yogaPort = 4000;

(async () => {
  const schema = await genSchema();
  const yoga = createYoga({
    schema,
    plugins: plugins,
    context: ({ request }) => {
      const clientHeader = request.headers.get('client') || '';

      return {
        clientHeader,
      };
    },
  });
  const server = createServer(yoga);

  server.listen(yogaPort, () => {
    console.log(`Server is listening at http://localhost:${yogaPort}/graphql`);
  });
})();
