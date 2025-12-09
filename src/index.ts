import { loadConfig } from '../config_loader';
import { initializeLogger, log, logError } from './utility/logger';
import { getAccessRequestsFromExcel, parseAccessRequest } from './utility/access_request_parser';
import { writeCommandFiles } from './utility/command_generator';
import { processRequest } from './utility/request_processor';
import { LOG_MESSAGES } from './constants';

const config = loadConfig();
function processAccessRequests() {
  log('Reading access request file...', false, false);
  log(`File path: ${config.inputFiles.accessRequest}`, false, false);

  let accessRequests;
  try {
    accessRequests = getAccessRequestsFromExcel(config.inputFiles.accessRequest);
    log('Successfully loaded Excel file', false, false);
    log(`Found ${accessRequests.length} access requests`, true, false);
  } catch (error) {
    logError('FATAL ERROR', 'Failed to read Excel file', error);
    throw error;
  }

  log('='.repeat(80), false, false);

  const allCommands: string[] = [];

  accessRequests.forEach((request: any, index: number) => {
    const requestData = parseAccessRequest(request);
    const commands = processRequest(requestData, index, accessRequests.length);
    allCommands.push(...commands);
  });

  log(LOG_MESSAGES.SCRIPT_COMPLETED, false, true);

  if (allCommands.length > 0) {
    log(`Total commands generated: ${allCommands.length}`, true, true);
    writeCommandFiles(allCommands, config.outputFiles.directory);
    console.log(`✓ Generated ${allCommands.length} commands successfully`);
  } else {
    log('⚠ No commands generated (no templates matched)', true, true);
  }
}

// Run the main process
try {
  initializeLogger();
  processAccessRequests();
} catch (error) {
  logError('FATAL ERROR', 'Script execution failed', error);
  console.error('✗ Script execution failed:', error);
  process.exit(1);
}