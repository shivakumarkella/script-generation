import { log } from './logger';
import { RequestPermissions, RequiredTemplate, NON_PERMISSION_FIELDS } from './permission_config';
import { isValidPermission, toReadableFieldName } from './helpers';
import { getTemplatePatterns, buildCombinedCpmWebPattern } from './template_pattern_builder';
import { processCombinedTemplate, processIndividualTemplates } from './template_matcher';

/**
 * Processes combined CPM Web + Autocomplete requirement
 * @param requestData - Parsed access request data
 * @param required - Array to store required templates
 */
function processCombinedCpmWebRequirement(
  requestData: RequestPermissions,
  required: RequiredTemplate[]
): void {
  const cpmWebValue = requestData.cpmWeb;
  const autocompleteValue = requestData.cpmWebPatientAutocomplete;
  
  if (!isValidPermission(cpmWebValue) || !isValidPermission(autocompleteValue)) {
    return;
  }
  
  const combinedPattern = buildCombinedCpmWebPattern(cpmWebValue, autocompleteValue);
  
  if (combinedPattern) {
    required.push({
      permissionType: 'Cpm Web + Autocomplete',
      accessLevel: `${cpmWebValue} + ${autocompleteValue}`,
      templatePattern: combinedPattern
    });
    
    log(`  ✓ Cpm Web + Autocomplete: ${cpmWebValue} + ${autocompleteValue} -> Looking for "${combinedPattern}"`, false, false);
  }
}

/**
 * Processes individual permission requirements
 * @param requestData - Parsed access request data
 * @param required - Array to store required templates
 */
function processIndividualRequirements(
  requestData: RequestPermissions,
  required: RequiredTemplate[]
): void {
  for (const [fieldName, fieldValue] of Object.entries(requestData)) {
    // Skip non-permission fields
    if (NON_PERMISSION_FIELDS.includes(fieldName)) {
      continue;
    }
    
    if (!isValidPermission(fieldValue)) {
      continue;
    }
    
    const templatePatterns = getTemplatePatterns(fieldName, fieldValue);
    
    if (templatePatterns.length === 0) {
      continue;
    }
    
    const readableFieldName = toReadableFieldName(fieldName);
    
    // Add each pattern as a separate required template
    for (const pattern of templatePatterns) {
      required.push({
        permissionType: readableFieldName,
        accessLevel: fieldValue,
        templatePattern: pattern
      });
      
      log(`  ✓ ${readableFieldName}: ${fieldValue} -> Looking for "${pattern}"`, false, false);
    }
  }
}

/**
 * Determines which role templates are required based on access request permissions
 * @param requestData - Parsed access request data
 * @returns Array of required template patterns
 */
export function getRequiredTemplates(requestData: RequestPermissions): RequiredTemplate[] {
  const required: RequiredTemplate[] = [];
  
  log('Analyzing permissions...', false, false);
  
  // Check for combined CPM Web + Autocomplete patterns first
  processCombinedCpmWebRequirement(requestData, required);
  
  // Process individual permission fields
  processIndividualRequirements(requestData, required);
  
  if (required.length === 0) {
    log('  No valid permissions found (all values are "Not Applicable", "No", or empty)', false, false);
  }
  
  return required;
}

/**
 * Filters role templates to only those matching required permissions
 * @param allTemplates - All available role templates
 * @param requiredTemplates - Required template patterns from access request
 * @returns Filtered array of matching templates
 */
export function filterTemplatesByPermissions(
  allTemplates: any[], 
  requiredTemplates: RequiredTemplate[]
): any[] {
  if (requiredTemplates.length === 0) {
    log('No required templates, skipping template matching', false, false);
    return [];
  }
  
  const matched: any[] = [];
  
  log('\nMatching templates:', false, false);
  
  // Process combined template first
  const hasCombinedTemplate = processCombinedTemplate(allTemplates, requiredTemplates, matched);
  
  // Process individual templates
  processIndividualTemplates(allTemplates, requiredTemplates, matched, hasCombinedTemplate);
  
  log(`\nTotal matched templates: ${matched.length}/${requiredTemplates.length}`, false, false);
  
  return matched;
}