import { log } from './logger';

interface TemplateData {
  id: number;
  name: string;
  schemaRequired: string[];
}

interface AccessRequestData {
  email: string;
  institutions?: string;
  programs?: string;
}

/**
 * Builds template values JSON based on schema required fields
 * @param schemaRequired - Array of required schema fields
 * @param institutionId - Institution ID value
 * @param programId - Program ID value
 * @returns JSON string for template values or empty string if no schema required
 */
function buildTemplateValues(
  schemaRequired: string[],
  institutionId: string,
  programId: string
): string {
  if (schemaRequired.length === 0) {
    return '';
  }

  const values: { [key: string]: string } = {};

  if (schemaRequired.includes(SCHEMA_FIELDS.INSTITUTION_ID)) {
    values[SCHEMA_FIELDS.INSTITUTION_ID] = institutionId;
  }

  if (schemaRequired.includes(SCHEMA_FIELDS.PROGRAM_ID)) {
    values[SCHEMA_FIELDS.PROGRAM_ID] = programId;
  }

  return JSON.stringify(values);
}

/**
 * Generates a single dhc-utils command for adding a user role
 * @param userEmail - User's email address
 * @param template - Template data containing id, name, and schema requirements
 * @param institutionId - Institution ID value
 * @param programId - Program ID value
 * @returns Generated command string
 */
import { DEFAULT_VALUES, SCHEMA_FIELDS, DHC_COMMANDS, OUTPUT_FILES } from '../constants';

export function generateAddRoleCommand(
  userEmail: string,
  template: TemplateData,
  institutionId: string = DEFAULT_VALUES.INSTITUTION_ID_PLACEHOLDER,
  programId: string = DEFAULT_VALUES.PROGRAM_ID_PLACEHOLDER
): string {
  const baseCommand = `${DHC_COMMANDS.ADD_ROLE} --user-name ${userEmail} --template-id ${template.id}`;

  // If no schema required, return base command
  if (template.schemaRequired.length === 0) {
    return baseCommand;
  }

  // Build template values based on schema requirements
  const templateValues = buildTemplateValues(
    template.schemaRequired,
    institutionId,
    programId
  );

  // Escape the quotes in the JSON string
  const escapedTemplateValues = templateValues.replace(/"/g, '\\"');

  return `${baseCommand} --template-values "${escapedTemplateValues}"`;
}

/**
 * Generates all commands for a single access request
 * @param requestData - Access request data containing email and other fields
 * @param templates - Array of matched role templates
 * @returns Array of generated commands
 */
export function generateCommandsForRequest(
  requestData: AccessRequestData,
  templates: TemplateData[]
): string[] {
  const commands: string[] = [];

  log(`Generating commands for ${requestData.email}...`, false, false);

  for (const template of templates) {
    const command = generateAddRoleCommand(
      requestData.email,
      template,
      requestData.institutions || '<Institution ID>',
      requestData.programs || '<Program ID>'
    );

    commands.push(command);
    log(`  ✓ ${template.name}`, false, false);
  }

  log(`Generated ${commands.length} commands`, true, false);

  return commands;
}

/**
 * Writes command files as plain text
 * @param commands - Array of command strings
 * @param outputDirectory - Directory to write files to
 */
export function writeCommandFiles(commands: string[], outputDirectory: string): void {
  const fs = require('fs');
  const path = require('path');
  
  // Save commands as plain text
  const commandsText = commands.join('\n\n');
  const commandsPath = path.join(outputDirectory, OUTPUT_FILES.COMMANDS);
  fs.writeFileSync(commandsPath, commandsText, 'utf-8');
}
