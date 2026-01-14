import { Logger } from '../logger';

export type ContextType = {
  logger: Logger;
  requestId: string;
  clientHeader: string;
};
