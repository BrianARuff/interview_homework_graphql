import { handleStreamOrSingleExecutionResult, type Plugin } from '@envelop/core';
import { v4 as uuid } from 'uuid';
import { ContextType } from '../types';

export const buildHeaders = (): Plugin<ContextType> => {
  return {
    onExecute({ extendContext, context }) {
      const requestId = uuid();

      context.logger.setRequestId(requestId);
      context.logger.setClientHeader(context.clientHeader);

      extendContext({ requestId: requestId });

      return {
        onExecuteDone(payload) {
          return handleStreamOrSingleExecutionResult(payload, ({ result, setResult }) => {
            const newResult = {
              ...result,
              metadata: {
                requestId: requestId,
              },
            };

            setResult(newResult);
          });
        },
      };
    },
  };
};
