/**
 * Configuration for permission matching
 */

// Permission values that should be processed
export const VALID_PERMISSIONS = [
  'Read And Write', 
  'Read Only', 
  'Yes', 
  'Data Monitor', 
  'Program Admin',
  'Web Program Admin',
  'Both (Program Admin & Data Monitor)'
];

// Invalid permission values that should be ignored
export const INVALID_PERMISSIONS = ['Not Applicable', 'No', 'N/A', 'NA', 'None'];

// Fields to skip when processing permissions
export const NON_PERMISSION_FIELDS = ['email', 'environment', 'institutions', 'programs'];

// Mapping of access request columns to role template name patterns
export const PERMISSION_TO_TEMPLATE_MAP: { [key: string]: string } = {
  'cpmWeb': 'cpm-web',
  'careManagement': 'care-management',
  'cpmMobileApp': 'mobile-app-user',
  'customerAdmin': 'customer-onboarding-admin',
  'cpmWebPatientAutocomplete': 'cpm-web-patient-search-autocomplete',
  'ccm': 'ccm-web',
  'shfm': 'shfm-web',
  'customerSupportAccess': 'support-web-admin'
};

export interface RequestPermissions {
  [key: string]: string;
}

export interface RequiredTemplate {
  permissionType: string; // e.g., "CPM Web"
  accessLevel: string;    // e.g., "Read And Write"
  templatePattern: string; // e.g., "cpm-web-read-write"
}
