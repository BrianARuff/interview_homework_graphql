import type { Plugin } from '@envelop/core';
import { Logger } from '../logger';
import { ContextType } from '../types';

export const useLogger = (): Plugin<ContextType> => {
  return {
    onParse({ extendContext }) {
      const logger = new Logger();
      extendContext({ logger: logger });
    },
  };
};
