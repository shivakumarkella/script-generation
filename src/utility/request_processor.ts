import { log } from './logger';
import { formatRequestedAccess } from './helpers';
import { getRequiredTemplates, filterTemplatesByPermissions } from './permission_matcher';
import { loadRoleTemplatesForEnvironment } from './role_template_loader';
import { generateCommandsForRequest } from './command_generator';

/**
 * Processes a single access request and generates commands
 * @param requestData - Parsed access request data
 * @param index - Request index for logging
 * @param total - Total number of requests
 * @returns Array of generated commands
 */
export function processRequest(requestData: any, index: number, total: number): string[] {
  log(`\n[Request ${index + 1}/${total}]`, false, false);
  log(`Email: ${requestData.email}`, true, false);
  log(`Environment: ${requestData.environment}`, true, false);
  
  const requestedAccess = formatRequestedAccess(requestData);
  if (requestedAccess.length > 0) {
    log(`Requested Access: ${requestedAccess.join(', ')}`, true, false);
  }
  
  log('-'.repeat(80), false, false);
  
  // Determine required templates based on permissions
  const requiredTemplates = getRequiredTemplates(requestData);
  
  // Load role templates for environment
  const templateResult = loadRoleTemplatesForEnvironment(
    requestData.environment, 
    requestData.email
  );
  
  if (!templateResult.success || !templateResult.templates) {
    log('='.repeat(80), false, false);
    return [];
  }
  
  // Filter templates by permissions
  const matchedTemplates = filterTemplatesByPermissions(
    templateResult.templates,
    requiredTemplates
  );
  
  if (matchedTemplates.length === 0) {
    log(`No matching templates found for the requested permissions`, true, false);
    log('='.repeat(80), false, false);
    return [];
  }
  
  log(`Matched ${matchedTemplates.length} templates`, true, false);
  log(`\nRequired Role Templates for ${requestData.environment}:`, false, false);
  log(JSON.stringify(matchedTemplates, null, 2), false, false);
  
  // Generate commands
  const commands = generateCommandsForRequest(requestData, matchedTemplates);
  log('='.repeat(80), false, false);
  
  return commands;
}
