/**
 * Common utility functions for validation and formatting
 */
import { VALID_PERMISSIONS, INVALID_PERMISSIONS } from './permission_config';
import { FIELD_NAMES } from '../constants';

/**
 * Checks if a permission value is valid
 */
export function isValidPermission(value: string | undefined | null): boolean {
  if (!value || value.trim() === '') return false;
  const normalizedValue = value.trim();
  return !INVALID_PERMISSIONS.includes(normalizedValue) && VALID_PERMISSIONS.includes(normalizedValue);
}

/**
 * Converts field name to readable format (camelCase -> Title Case)
 */
export function toReadableFieldName(fieldName: string): string {
  return fieldName
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();
}

/**
 * Formats requested access permissions for logging
 */
export function formatRequestedAccess(requestData: any): string[] {
  const permissions = [
    { key: FIELD_NAMES.CUSTOMER_ADMIN, label: 'Customer Admin' },
    { key: FIELD_NAMES.CPM_WEB, label: 'CPM Web' },
    { key: FIELD_NAMES.CARE_MANAGEMENT, label: 'Care Management' },
    { key: FIELD_NAMES.CPM_MOBILE_APP, label: 'CPM Mobile App' },
    { key: FIELD_NAMES.CPM_WEB_AUTOCOMPLETE, label: 'CPM Web Autocomplete' },
    { key: FIELD_NAMES.CCM, label: 'CCM' },
    { key: FIELD_NAMES.SHFM, label: 'SHFM' },
    { key: FIELD_NAMES.CUSTOMER_SUPPORT, label: 'Customer Support' }
  ];

  return permissions
    .filter(({ key }) => {
      const value = requestData[key];
      return value && value !== 'Not Applicable' && value !== 'No';
    })
    .map(({ key, label }) => `${label}: ${requestData[key]}`);
}

/**
 * Maps environment to role template file path
 */
export function getRoleTemplateFile(environment: string, config: any): string | undefined {
  const envMap: { [key: string]: string } = {
    'Dev': config.inputFiles.roleTemplates.dev,
    'Pilot': config.inputFiles.roleTemplates.pilot,
    'Production': config.inputFiles.roleTemplates.production,
    'QA': config.inputFiles.roleTemplates.qa,
    'QA2': config.inputFiles.roleTemplates.qa2,
    'SysQA': config.inputFiles.roleTemplates.sysQa
  };
  return envMap[environment];
}
