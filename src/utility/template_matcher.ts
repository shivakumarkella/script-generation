import { log } from './logger';
import { RequiredTemplate } from './permission_config';

/**
 * Checks if a template pattern should be skipped when combined template exists
 * @param templatePattern - Template pattern to check
 * @returns true if should be skipped
 */
function shouldSkipForCombined(templatePattern: string): boolean {
  // Skip individual CPM Web read-write/read-only templates
  if (templatePattern.startsWith('cpm-web-') && 
      (templatePattern.includes('read-write') || templatePattern.includes('read-only'))) {
    return true;
  }
  
  // Skip individual autocomplete template
  if (templatePattern === 'cpm-web-patient-search-autocomplete') {
    return true;
  }
  
  return false;
}

/**
 * Finds a template matching the given pattern
 * @param allTemplates - All available templates
 * @param pattern - Pattern to match
 * @returns Matched template or undefined
 */
function findMatchingTemplate(allTemplates: any[], pattern: string): any | undefined {
  return allTemplates.find(template => {
    const templateName = template.name.toLowerCase();
    return templateName.includes(pattern);
  });
}

/**
 * Processes the combined CPM Web + Autocomplete template
 * @param allTemplates - All available templates
 * @param requiredTemplates - Required template patterns
 * @param matched - Array to store matched templates
 * @returns true if combined template was found
 */
export function processCombinedTemplate(
  allTemplates: any[],
  requiredTemplates: RequiredTemplate[],
  matched: any[]
): boolean {
  const combinedPattern = requiredTemplates.find(req => 
    req.permissionType === 'Cpm Web + Autocomplete'
  );
  
  if (!combinedPattern) {
    return false;
  }
  
  const matchedTemplate = findMatchingTemplate(allTemplates, combinedPattern.templatePattern);
  
  if (matchedTemplate) {
    matched.push(matchedTemplate);
    log(`  ✓ Found combined: ${matchedTemplate.name} (ID: ${matchedTemplate.id})`, false, false);
    return true;
  } else {
    log(`  ✗ Combined template NOT FOUND: ${combinedPattern.templatePattern}`, false, false);
    return false;
  }
}

/**
 * Processes individual template requirements
 * @param allTemplates - All available templates
 * @param requiredTemplates - Required template patterns
 * @param matched - Array to store matched templates
 * @param hasCombinedTemplate - Whether combined template was found
 */
export function processIndividualTemplates(
  allTemplates: any[],
  requiredTemplates: RequiredTemplate[],
  matched: any[],
  hasCombinedTemplate: boolean
): void {
  for (const required of requiredTemplates) {
    // Skip the combined pattern (already processed)
    if (required.permissionType === 'Cpm Web + Autocomplete') {
      continue;
    }
    
    // If combined template was found, skip individual CPM Web and Autocomplete
    if (hasCombinedTemplate && shouldSkipForCombined(required.templatePattern)) {
      log(`  ⊛ Skipped (using combined): ${required.templatePattern}`, false, false);
      continue;
    }
    
    // Find template that matches the pattern
    const matchedTemplate = findMatchingTemplate(allTemplates, required.templatePattern);
    
    if (matchedTemplate) {
      matched.push(matchedTemplate);
      log(`  ✓ Found: ${matchedTemplate.name} (ID: ${matchedTemplate.id})`, false, false);
    } else {
      log(`  ✗ NOT FOUND: ${required.templatePattern}`, false, false);
    }
  }
}
