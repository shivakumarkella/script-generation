import { PERMISSION_TO_TEMPLATE_MAP } from './permission_config';
import { ACCESS_LEVELS, TEMPLATE_SUFFIXES, FIELD_NAMES, SEPARATORS } from '../constants';

/**
 * Builds template patterns for CCM and SHFM specific values
 * @param basePattern - Base template pattern
 * @param normalizedAccess - Normalized access level
 * @param fieldName - Field name to handle SHFM specific logic
 * @returns Array of template patterns or null if not applicable
 */
function buildCcmShfmPatterns(basePattern: string, normalizedAccess: string, fieldName?: string): string[] | null {
  if (normalizedAccess === ACCESS_LEVELS.DATA_MONITOR) {
    return [`${basePattern}-${TEMPLATE_SUFFIXES.DATA_MONITOR}`];
  }
  
  if (normalizedAccess === ACCESS_LEVELS.PROGRAM_ADMIN || normalizedAccess === ACCESS_LEVELS.WEB_PROGRAM_ADMIN) {
    // For SHFM Web Program Admin, use shfm-web-admin pattern
    if (fieldName === FIELD_NAMES.SHFM && normalizedAccess === ACCESS_LEVELS.WEB_PROGRAM_ADMIN) {
      return [`${basePattern}-${TEMPLATE_SUFFIXES.ADMIN}`];
    }
    return [`${basePattern}-${TEMPLATE_SUFFIXES.PROGRAM_ADMIN}`, `${basePattern}-${TEMPLATE_SUFFIXES.ADMIN}`];
  }
  
  if (normalizedAccess === ACCESS_LEVELS.BOTH_ADMIN_AND_MONITOR) {
    // For SHFM, use admin (not program-admin) + data-monitor
    if (fieldName === FIELD_NAMES.SHFM) {
      return [
        `${basePattern}-${TEMPLATE_SUFFIXES.ADMIN}`,
        `${basePattern}-${TEMPLATE_SUFFIXES.DATA_MONITOR}`
      ];
    }
    // For CCM, use program-admin + data-monitor
    return [
      `${basePattern}-${TEMPLATE_SUFFIXES.PROGRAM_ADMIN}`,
      `${basePattern}-${TEMPLATE_SUFFIXES.DATA_MONITOR}`
    ];
  }
  
  return null;
}

/**
 * Builds template pattern with access level suffix
 * @param basePattern - Base template pattern
 * @param accessLevel - Access level (e.g., "Read And Write")
 * @returns Template pattern with suffix
 */
function buildPatternWithSuffix(basePattern: string, accessLevel: string): string {
  // Convert "Read And Write" -> "read-write", "Read Only" -> "read-only"
  const accessSuffix = accessLevel.toLowerCase()
    .replace(SEPARATORS.AND, SEPARATORS.DASH)
    .replace(new RegExp(SEPARATORS.SPACE, 'g'), SEPARATORS.DASH);
  return `${basePattern}-${accessSuffix}`;
}

/**
 * Converts permission field name and access level to template name pattern
 * @param fieldName - Field name from request (e.g., "cpmWeb")
 * @param accessLevel - Access level (e.g., "Read And Write", "Yes", "Data Monitor")
 * @returns Array of template name patterns to search for
 */
export function getTemplatePatterns(fieldName: string, accessLevel: string): string[] {
  const basePattern = PERMISSION_TO_TEMPLATE_MAP[fieldName];
  if (!basePattern) return [];
  
  // For "Yes" values (like autocomplete or customer support), return the base pattern
  if (accessLevel.toLowerCase() === ACCESS_LEVELS.YES) {
    return [basePattern];
  }
  
  // Handle CCM and SHFM specific values
  const normalizedAccess = accessLevel.toLowerCase();
  const ccmShfmPatterns = buildCcmShfmPatterns(basePattern, normalizedAccess, fieldName);
  if (ccmShfmPatterns) {
    return ccmShfmPatterns;
  }
  
  // Special handling for Customer Admin - doesn't have read-write/read-only suffix
  if (fieldName === FIELD_NAMES.CUSTOMER_ADMIN) {
    return [basePattern];
  }
  
  // Standard pattern with access level suffix
  return [buildPatternWithSuffix(basePattern, accessLevel)];
}

/**
 * Builds combined CPM Web + Autocomplete pattern if both permissions exist
 * @param cpmWebValue - CPM Web permission value
 * @param autocompleteValue - Autocomplete permission value
 * @returns Combined pattern or null if not applicable
 */
export function buildCombinedCpmWebPattern(
  cpmWebValue: string, 
  autocompleteValue: string
): string | null {
  const cpmWebAccess = cpmWebValue.toLowerCase();
  
  // Check for combined template patterns
  if (cpmWebAccess === 'read and write' || cpmWebAccess === 'read only') {
    const accessType = cpmWebAccess === 'read and write' ? 'read-write' : 'read-only';
    return `cpm-web-${accessType}-autocomplete`;
  }
  
  return null;
}
