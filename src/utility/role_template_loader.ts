import { readFileToJson } from './read_xlsx_data';
import { loadConfig } from '../../config_loader';
import { getRoleTemplateFile } from './helpers';
import { processRoleTemplates } from './template_processor';
import { log, logError } from './logger';

interface ProcessedTemplateData {
  success: boolean;
  templates?: any[];
  totalCount?: number;
  latestCount?: number;
  error?: any;
}

/**
 * Loads and processes role templates for a specific environment
 * @param environment - Environment name (Dev, QA, Production, etc.)
 * @param email - User email (for error logging context)
 * @returns Processed template data with success status
 */
export function loadRoleTemplatesForEnvironment(
  environment: string,
  email: string
): ProcessedTemplateData {
  const config = loadConfig();
  const roleTemplateFile = getRoleTemplateFile(environment, config);

  if (!roleTemplateFile) {
    const warningMsg = `No role template file found for environment: ${environment}`;
    log(`WARNING: ${warningMsg}`);
    logError('WARNING', `Missing template mapping for environment (${email})`, new Error(warningMsg));
    return { success: false };
  }

  const fileName = roleTemplateFile.split('\\').pop();
  log(`Loading role templates from: ${fileName}`, false, false);

  try {
    const roleTemplates = readFileToJson(roleTemplateFile);
    log(`Successfully loaded role templates`, false, false);

    // Process templates: extract fields and filter to latest versions only
    const latestTemplates = processRoleTemplates(roleTemplates);

    log(`Total templates (all versions): ${roleTemplates.length}`, false, false);
    log(`Latest templates only: ${latestTemplates.length}`, false, false);

    return {
      success: true,
      templates: latestTemplates,
      totalCount: roleTemplates.length,
      latestCount: latestTemplates.length
    };
  } catch (error) {
    logError('ERROR', `Failed to read role template file for ${environment} (${email})`, error);
    return { success: false, error };
  }
}
