/**
 * Application-wide constants
 */

// Access level constants
export const ACCESS_LEVELS = {
  DATA_MONITOR: 'data monitor',
  PROGRAM_ADMIN: 'program admin',
  WEB_PROGRAM_ADMIN: 'web program admin',
  BOTH_ADMIN_AND_MONITOR: 'both (program admin & data monitor)',
  READ_AND_WRITE: 'read and write',
  READ_ONLY: 'read only',
  YES: 'yes'
} as const;

// Template suffix patterns
export const TEMPLATE_SUFFIXES = {
  ADMIN: 'admin',
  PROGRAM_ADMIN: 'program-admin',
  DATA_MONITOR: 'data-monitor',
  READ_WRITE: 'read-write',
  READ_ONLY: 'read-only'
} as const;

// Field names
export const FIELD_NAMES = {
  SHFM: 'shfm',
  CCM: 'ccm',
  CUSTOMER_ADMIN: 'customerAdmin',
  CPM_WEB: 'cpmWeb',
  CARE_MANAGEMENT: 'careManagement',
  CPM_MOBILE_APP: 'cpmMobileApp',
  CPM_WEB_AUTOCOMPLETE: 'cpmWebPatientAutocomplete',
  CUSTOMER_SUPPORT: 'customerSupportAccess'
} as const;

// Default values
export const DEFAULT_VALUES = {
  EMPTY_REPLACEMENT: 'NO',
  INSTITUTION_ID_PLACEHOLDER: '<Institution ID>',
  PROGRAM_ID_PLACEHOLDER: '<Program ID>'
} as const;

// Schema field names
export const SCHEMA_FIELDS = {
  INSTITUTION_ID: 'institutionId',
  PROGRAM_ID: 'programId'
} as const;

// File extensions
export const FILE_EXTENSIONS = {
  TXT: '.txt',
  XLSX: '.xlsx',
  XLS: '.xls'
} as const;

// Environment names
export const ENVIRONMENTS = {
  DEV: 'Dev',
  PILOT: 'Pilot',
  PRODUCTION: 'Production',
  QA: 'QA',
  QA2: 'QA2',
  SYS_QA: 'SysQA'
} as const;

// Environment URL mappings
export const ENVIRONMENT_URL_MAP = {
  [ENVIRONMENTS.DEV]: 'dev',
  [ENVIRONMENTS.PILOT]: 'pilot',
  [ENVIRONMENTS.PRODUCTION]: '',  // Production has no subdomain
  [ENVIRONMENTS.QA]: 'qa',
  [ENVIRONMENTS.QA2]: 'qa2',
  [ENVIRONMENTS.SYS_QA]: 'sysqa'
} as const;

// Base URL
export const BASE_URL = 'https://aaa.care.analog.com/';

// Excel column names
export const EXCEL_COLUMNS = {
  EMAIL: 'Email Address to Login',
  ENVIRONMENT: 'Environment',
  INSTITUTIONS: 'Institutions',
  PROGRAMS: 'Programs',
  CUSTOMER_ADMIN: 'Customer Admin ',
  CPM_WEB: 'CPM Web',
  CARE_MANAGEMENT: 'Care Management',
  CPM_MOBILE_APP: 'CPM Mobile App',
  CPM_WEB_AUTOCOMPLETE: 'CPM Web UI patient autocomplete',
  CCM: '(CCM) Chronic Care Management',
  SHFM: 'SHFM  (Sensinel Heart Failure Management) ',
  CUSTOMER_SUPPORT: 'Customer Support Access',
  NAME: 'Name',
  USER_NAME: 'User Name'
} as const;

// Default sheet name
export const DEFAULT_SHEET_NAME = 'v1.o';

// Email domain to exclude from invitations
export const EXCLUDED_EMAIL_DOMAIN = '@analog.com';

// String separators
export const SEPARATORS = {
  AND: ' and ',
  SPACE: ' ',
  DASH: '-',
  AT: '@'
} as const;

// Log messages
export const LOG_MESSAGES = {
  SCRIPT_STARTED: '=== Script Execution Started ===',
  SCRIPT_COMPLETED: '\\n=== Script Execution Completed ===',
  EVAL_COMMANDS_START: '=== Generating Evaluate Commands ===\\n',
  REGISTER_COMMANDS_START: '=== Generating Registration Commands ===\\n',
  INVITE_COMMANDS_START: '=== Generating Invitation Commands ===\\n',
  GET_USER_COMMANDS_START: '=== Generating Get User Commands ===\\n'
} as const;

// Output file names
export const OUTPUT_FILES = {
  COMMANDS: 'commands.txt',
  EVALUATE: 'evaluate_commands.txt',
  REGISTER: 'register_commands.txt',
  INVITE: 'invite_commands.txt',
  GET_USER: 'get_user_commands.txt',
  PROCESS_LOG: 'process.log',
  ERROR_LOG: 'errors.log'
} as const;

// DHC Utils command prefixes
export const DHC_COMMANDS = {
  ADD_ROLE: 'dhc-utils auth user-roles add',
  EVALUATE: 'dhc-utils auth user-roles evaluate',
  REGISTER: 'dhc-utils user register -u',
  INVITE: 'dhc-utils user invite-user',
  GET_USER: 'dhc-utils user get-user -e'
} as const;
