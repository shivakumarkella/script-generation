import * as XLSX from 'xlsx';
import * as path from 'path';
import * as fs from 'fs';
import { DEFAULT_VALUES, FILE_EXTENSIONS, DEFAULT_SHEET_NAME } from '../constants';

// Load and export configuration
const configPath = path.resolve(__dirname, '../../config.json');
export const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

/**
 * Processes Excel row data: trims values and replaces empty with "NO"
 */
function processExcelData(jsonData: any[]): any[] {
  return jsonData.map((row: any) => {
    const processedRow: any = {};
    for (const key in row) {
      let value = row[key];
      
      // Convert to string, trim, and replace empty with "NO"
      if (value !== null && value !== undefined) {
        value = String(value).trim();
      }
      processedRow[key] = (!value || value === '') ? DEFAULT_VALUES.EMPTY_REPLACEMENT : value;
    }
    return processedRow;
  });
}

/**
 * Reads and parses text files as JSON or JavaScript objects
 */
function readTextFile(filePath: string): any {
  const content = fs.readFileSync(filePath, 'utf-8');
  
  // Try JSON first, then JavaScript eval
  try {
    return JSON.parse(content);
  } catch {
    return eval(`(${content})`); // Safe for trusted data
  }
}

/**
 * Universal file reader for Excel and text files
 * @param filePath - Path to file (.xlsx, .xls, or .txt)
 * @returns Parsed file data
 */
export function readFileToJson(filePath: string): any {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const fileExtension = path.extname(filePath).toLowerCase();
  
  if (fileExtension === FILE_EXTENSIONS.TXT) {
    return readTextFile(filePath);
  }
  
  if (fileExtension === FILE_EXTENSIONS.XLSX || fileExtension === FILE_EXTENSIONS.XLS) {
    const workbook = XLSX.readFile(filePath);
    const allSheets: any = {};
    
    workbook.SheetNames.forEach((sheetName) => {
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);
      allSheets[sheetName] = processExcelData(jsonData);
    });
    
    return allSheets;
  }
  
  throw new Error(`Unsupported file format: ${fileExtension}. Supported: .xlsx, .xls, .txt`);
}