import { buildHTTPExecutor } from '@graphql-tools/executor-http';
import { createYoga, Plugin } from 'graphql-yoga';
import plugins from '../src/envelop/index';
import { genSchema } from '../src/schema';
import { ContextType } from '../src/types';

console.profile = jest.fn();
const schema = genSchema();

const seen: string[] = [];

export const clientHeaderTestPlugin = (): Plugin<ContextType> => {
  return {
    onRequest({ request }: any) {
      request.headers.set('client', 'test-client');
    },
  };
};

const pluginList: Plugin<ContextType>[] = [clientHeaderTestPlugin(), ...(plugins as Plugin<ContextType>[])];

const yoga = createYoga({ schema, plugins: pluginList });

export const executor = buildHTTPExecutor({
  fetch: yoga.fetch,
});
