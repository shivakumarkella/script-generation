import { config } from './read_xlsx_data';
import { getAccessRequestsFromExcel, parseAccessRequest } from './access_request_parser';
import * as fs from 'fs';
import * as path from 'path';
import { 
  ENVIRONMENTS, 
  ENVIRONMENT_URL_MAP, 
  BASE_URL, 
  EXCLUDED_EMAIL_DOMAIN, 
  DHC_COMMANDS, 
  OUTPUT_FILES, 
  LOG_MESSAGES, 
  EXCEL_COLUMNS, 
  SEPARATORS 
} from '../constants';

/**
 * Command generator types
 */
type CommandType = 'evaluate' | 'register' | 'invite' | 'get-user';

interface CommandConfig {
  type: CommandType;
  outputFile: string;
  logMessage: string;
  commandPrefix: string;
  excludeAnalogEmails?: boolean;
}

/**
 * Maps environment to URL subdomain
 */
function getEnvironmentUrl(environment: string): string {
  if (environment === ENVIRONMENTS.PRODUCTION) {
    return BASE_URL;
  }
  const envKey = ENVIRONMENT_URL_MAP[environment as keyof typeof ENVIRONMENT_URL_MAP] || environment.toLowerCase();
  return `https://aaa.${envKey}.care.analog.com/`;
}

/**
 * Generic command generator function
 */
export function generateCommands(commandType: CommandType): void {
  const configs: Record<CommandType, CommandConfig> = {
    'evaluate': {
      type: 'evaluate',
      outputFile: OUTPUT_FILES.EVALUATE,
      logMessage: LOG_MESSAGES.EVAL_COMMANDS_START,
      commandPrefix: DHC_COMMANDS.EVALUATE
    },
    'register': {
      type: 'register',
      outputFile: OUTPUT_FILES.REGISTER,
      logMessage: LOG_MESSAGES.REGISTER_COMMANDS_START,
      commandPrefix: DHC_COMMANDS.REGISTER
    },
    'invite': {
      type: 'invite',
      outputFile: OUTPUT_FILES.INVITE,
      logMessage: LOG_MESSAGES.INVITE_COMMANDS_START,
      commandPrefix: DHC_COMMANDS.INVITE,
      excludeAnalogEmails: true
    },
    'get-user': {
      type: 'get-user',
      outputFile: OUTPUT_FILES.GET_USER,
      logMessage: LOG_MESSAGES.GET_USER_COMMANDS_START,
      commandPrefix: DHC_COMMANDS.GET_USER
    }
  };

  const cmdConfig = configs[commandType];
  console.log(cmdConfig.logMessage);

  try {
    const accessRequests = getAccessRequestsFromExcel(config.inputFiles.accessRequest);
    console.log(`Found ${accessRequests.length} access requests`);

    // Extract unique emails
    const uniqueEmailData = new Map<string, any>();
    accessRequests.forEach((request: any) => {
      const requestData = parseAccessRequest(request);
      const shouldExclude = cmdConfig.excludeAnalogEmails && requestData.email.endsWith(EXCLUDED_EMAIL_DOMAIN);
      
      if (!shouldExclude && !uniqueEmailData.has(requestData.email)) {
        uniqueEmailData.set(requestData.email, { requestData, request });
      }
    });

    const excludeMsg = cmdConfig.excludeAnalogEmails ? ` (excluding ${EXCLUDED_EMAIL_DOMAIN})` : '';
    console.log(`Found ${uniqueEmailData.size} unique email addresses${excludeMsg}\n`);

    // Generate commands based on type
    const commands = Array.from(uniqueEmailData.values()).map(({ requestData, request }) => {
      switch (commandType) {
        case 'evaluate':
          return `${cmdConfig.commandPrefix} --user-name ${requestData.email}|jq`;
        
        case 'register':
          return `${cmdConfig.commandPrefix} ${requestData.email}|jq`;
        
        case 'invite':
          const userName = request[EXCEL_COLUMNS.NAME] || request[EXCEL_COLUMNS.USER_NAME] || requestData.email.split(SEPARATORS.AT)[0];
          const environmentUrl = getEnvironmentUrl(requestData.environment);
          return `${cmdConfig.commandPrefix} -e ${requestData.email} -n "${userName}" -r ${environmentUrl} | jq`;
        
        case 'get-user':
          return `${cmdConfig.commandPrefix} ${requestData.email}`;
        
        default:
          return '';
      }
    });

    // Write to output file
    const outputDir = config.outputFiles.directory;
    const commandsText = commands.join('\n\n');
    const commandsPath = path.join(outputDir, cmdConfig.outputFile);
    fs.writeFileSync(commandsPath, commandsText, 'utf-8');

    console.log(`✓ Generated ${commands.length} ${commandType} commands successfully`);
    console.log(`✓ Text file: ${commandsPath}`);

  } catch (error) {
    console.error(`✗ Failed to generate ${commandType} commands:`, error);
    process.exit(1);
  }
}
