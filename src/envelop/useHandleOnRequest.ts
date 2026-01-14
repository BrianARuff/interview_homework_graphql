import { Plugin } from 'graphql-yoga';
import { ContextType } from '../types';

export const useHandleOnRequest = (): Plugin<ContextType> => {
  return {
    onRequest({ request }) {
      const clientHeader = request.headers.get('client');

      if (!clientHeader) {
        throw new Error('Missing required "client" header');
      }
    },
  };
};
