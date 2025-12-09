import * as fs from 'fs';
import * as path from 'path';
import { loadConfig } from '../../config_loader';
import { OUTPUT_FILES, LOG_MESSAGES } from '../constants';

const cfg = loadConfig();
const logFilePath = path.join(cfg.outputFiles.directory, OUTPUT_FILES.PROCESS_LOG);
const errorFilePath = path.join(cfg.outputFiles.directory, OUTPUT_FILES.ERROR_LOG);

export function initializeLogger() {
  fs.writeFileSync(logFilePath, '', 'utf-8');
  fs.writeFileSync(errorFilePath, '', 'utf-8');
  log(LOG_MESSAGES.SCRIPT_STARTED, true, true);
  log(`Timestamp: ${new Date().toISOString()}`, true, false);
  log('='.repeat(80), true, false);
}

export function log(message: string, logToFile: boolean = true, logToConsole: boolean = true) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;

  if (logToFile) {
    fs.appendFileSync(logFilePath, logMessage, 'utf-8');
  }
  if (logToConsole) {
    console.log(message);
  }
}

export function logMinimal(message: string) {
  fs.appendFileSync(logFilePath, `${message}\n`, 'utf-8');
}

export function logError(errorType: string, context: string, error: any) {
  const timestamp = new Date().toISOString();
  const errorMessage = `[${timestamp}] ${errorType}\nContext: ${context}\nError: ${error}\nStack: ${error?.stack || 'N/A'}\n${'='.repeat(80)}\n`;

  fs.appendFileSync(errorFilePath, errorMessage, 'utf-8');

  log(`${errorType}: ${context}`, true, true);
  log(`Error details: ${error?.message || error}`, true, true);
}
