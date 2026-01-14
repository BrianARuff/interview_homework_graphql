import winston from 'winston';

export class Logger {
  private winston: any;
  requestId: string = '';
  clientHeader: string = '';
  constructor() {
    this.winston = winston.createLogger({
      level: 'info',
      defaultMeta: {
        requestId: this.requestId,
        clientHeader: this.clientHeader,
      },
      format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
      transports: [new winston.transports.Console()],
    });
  }

  setClientHeader(clientHeader: string) {
    this.clientHeader = clientHeader;
    this.winston.defaultMeta.clientHeader = clientHeader;
  }

  setRequestId(requestId: string) {
    this.requestId = requestId;
    this.winston.defaultMeta.requestId = requestId;
  }

  info(message: string, meta?: object) {
    this.winston.info(message, meta);
  }

  error(message: string, meta?: object) {
    this.winston.error(message, meta);
  }

  warn(message: string, meta?: object) {
    this.winston.warn(message, meta);
  }
}
