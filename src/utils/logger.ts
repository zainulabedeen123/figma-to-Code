import chalk from 'chalk';

export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3,
}

export class Logger {
  private level: LogLevel;
  private prefix: string;

  constructor(prefix: string = 'FigmaToReact', level: LogLevel = LogLevel.INFO) {
    this.prefix = prefix;
    this.level = level;
  }

  setLevel(level: LogLevel): void {
    this.level = level;
  }

  error(message: string, error?: Error): void {
    if (this.level >= LogLevel.ERROR) {
      console.error(chalk.red(`[${this.prefix}] ERROR: ${message}`));
      if (error) {
        console.error(chalk.red(error.stack || error.message));
      }
    }
  }

  warn(message: string): void {
    if (this.level >= LogLevel.WARN) {
      console.warn(chalk.yellow(`[${this.prefix}] WARN: ${message}`));
    }
  }

  info(message: string): void {
    if (this.level >= LogLevel.INFO) {
      console.log(chalk.blue(`[${this.prefix}] INFO: ${message}`));
    }
  }

  success(message: string): void {
    if (this.level >= LogLevel.INFO) {
      console.log(chalk.green(`[${this.prefix}] SUCCESS: ${message}`));
    }
  }

  debug(message: string, data?: any): void {
    if (this.level >= LogLevel.DEBUG) {
      console.log(chalk.gray(`[${this.prefix}] DEBUG: ${message}`));
      if (data) {
        console.log(chalk.gray(JSON.stringify(data, null, 2)));
      }
    }
  }

  progress(message: string): void {
    if (this.level >= LogLevel.INFO) {
      console.log(chalk.cyan(`[${this.prefix}] ${message}`));
    }
  }
}

export const logger = new Logger();
