import { readFileToJson } from './read_xlsx_data';

/**
 * Reads and extracts access requests from Excel file
 * @param filePath - Path to the Excel file
 * @returns Array of access request objects
 */
import { DEFAULT_SHEET_NAME, EXCEL_COLUMNS } from '../constants';

export function getAccessRequestsFromExcel(filePath: string): any[] {
  const excelData = readFileToJson(filePath);
  
  // Try 'v1.o' first, then fall back to first non-empty sheet
  let accessRequests = excelData[DEFAULT_SHEET_NAME] || [];
  
  if (accessRequests.length === 0) {
    const sheets = Object.keys(excelData);
    for (const sheetName of sheets) {
      if (Array.isArray(excelData[sheetName]) && excelData[sheetName].length > 0) {
        accessRequests = excelData[sheetName];
        break;
      }
    }
  }
  
  return accessRequests;
}

/**
 * Extracts relevant fields from an access request
 * @param request - Raw access request object
 * @returns Structured request data
 */
export function parseAccessRequest(request: any) {
  return {
    email: request[EXCEL_COLUMNS.EMAIL],
    environment: request[EXCEL_COLUMNS.ENVIRONMENT],
    institutions: request[EXCEL_COLUMNS.INSTITUTIONS],
    programs: request[EXCEL_COLUMNS.PROGRAMS],
    customerAdmin: request[EXCEL_COLUMNS.CUSTOMER_ADMIN],
    cpmWeb: request[EXCEL_COLUMNS.CPM_WEB],
    careManagement: request[EXCEL_COLUMNS.CARE_MANAGEMENT],
    cpmMobileApp: request[EXCEL_COLUMNS.CPM_MOBILE_APP],
    cpmWebPatientAutocomplete: request[EXCEL_COLUMNS.CPM_WEB_AUTOCOMPLETE],
    ccm: request[EXCEL_COLUMNS.CCM],
    shfm: request[EXCEL_COLUMNS.SHFM],
    customerSupportAccess: request[EXCEL_COLUMNS.CUSTOMER_SUPPORT]
  };
}
