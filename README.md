# DHC Utils Script Generation

Automated TypeScript system for processing user access requests and generating dhc-utils commands for role assignment, user evaluation, registration, invitation, and user retrieval.

## 📋 Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Input Files Setup](#input-files-setup)
- [Usage](#usage)
- [Output Files](#output-files)
- [Logging System](#logging-system)
- [Project Structure](#project-structure)
- [Command Types](#command-types)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

This system automates the generation of dhc-utils commands by:
1. Reading user access requests from Excel files
2. Matching requested permissions to environment-specific role templates
3. Filtering templates to use only the latest versions (semantic versioning support)
4. Generating properly formatted dhc-utils commands with escaped JSON
5. Creating separate command files for different operations

## ✨ Features

- **Multi-Format Support**: Reads `.xlsx`, `.xls`, and `.txt` files
- **Smart Template Matching**: Matches user permissions to correct role templates with combined pattern support
- **Version Filtering**: Automatically selects latest template versions (supports X.Y.Z and -X formats)
- **5 Command Types**: Generate commands for role assignment, evaluation, registration, invitation, and user retrieval
- **Environment Support**: Handles 6 environments (Dev, Pilot, Production, QA, QA2, SysQA)
- **Three-Tier Logging**: Console (ultra-minimal), process.log (30 lines), errors.log (detailed errors)
- **JSON Escaping**: Properly escapes JSON for shell compatibility
- **Centralized Constants**: All configuration values in one maintainable file
- **Email Filtering**: Excludes @analog.com emails from invitation commands

## 🔧 Prerequisites

- Node.js (v14 or higher recommended)
- npm (v6 or higher)
- TypeScript (v5.9.3)
- Access to dhc-utils environment bastions

## 📦 Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd dhc-utils-script-generation
   ```

2. **Install dependencies**:

   ## .env Sample

   Create a `.env` file at the project root to provide the referenced environment variables used in `config.json`. Example `.env`:

   ```dotenv
   # Input file
   INPUT_ACCESS_REQUEST=./input_files/access_request_file/access_request.xlsx

   # Role templates
   ROLE_TEMPLATE_DEV=./input_files/role_templates/Dev_role_templates.txt
   ROLE_TEMPLATE_PILOT=./input_files/role_templates/Pilot.txt
   ROLE_TEMPLATE_PROD=./input_files/role_templates/Production_role_templates.txt
   ROLE_TEMPLATE_QA=./input_files/role_templates/QA_role_templates.txt
   ROLE_TEMPLATE_QA2=./input_files/role_templates/QA2_role_templates.txt
   ROLE_TEMPLATE_SYSQA=./input_files/role_templates/SysQA_role_templates.txt

   # Output directory
   OUTPUT_DIRECTORY=./output_files
   ```

   Notes:
   - Paths may be absolute or relative to the project root.
   - On Windows, backslashes are supported and will be handled by the loader.
   - Keep `.env` out of version control if it contains sensitive or environment-specific paths.

   ```bash
   npm install
   ```

3. **Verify installation**:
   ```bash
   npm run all
   ```

## ⚙️ Configuration

The system uses `config.json` for environment-specific paths. Configuration is loaded by `config_loader.ts`, which supports `${ENV_VAR}` interpolation from a `.env` file (place environment-specific paths in `.env` and reference them in `config.json`). No manual changes are needed unless adding new environments.

**Default Configuration** (supports `${ENV_VAR}` placeholders resolved from `.env`):
```json
{
   "inputFiles": {
      "accessRequest": "${INPUT_ACCESS_REQUEST}",
      "roleTemplates": {
         "dev": "${ROLE_TEMPLATE_DEV}",
         "pilot": "${ROLE_TEMPLATE_PILOT}",
         "production": "${ROLE_TEMPLATE_PROD}",
         "qa": "${ROLE_TEMPLATE_QA}",
         "qa2": "${ROLE_TEMPLATE_QA2}",
         "sysQa": "${ROLE_TEMPLATE_SYSQA}"
      }
   },
   "outputFiles": {
      "directory": "${OUTPUT_DIRECTORY}"
   }
}
```

## 📂 Input Files Setup

### Step 1: Get Role Templates from Bastion

For **each environment** you need to process:

1. **Connect to the environment bastion**:
   ```bash
   # Example for Dev environment
   ssh dev-bastion-host
   ```

2. **Execute dhc-utils command**:
   ```bash
   dhc-utils auth role-templates list
   ```

3. **Copy the output** to the corresponding template file:
   - **Dev**: `input_files/role_templates/Dev_role_templates.txt`
   - **Pilot**: `input_files/role_templates/Pilot.txt`
   - **Production**: `input_files/role_templates/Production_role_templates.txt`
   - **QA**: `input_files/role_templates/QA_role_templates.txt`
   - **QA2**: `input_files/role_templates/QA2_role_templates.txt`
   - **SysQA**: `input_files/role_templates/SysQA_role_templates.txt`

**Template File Format Example**:
```javascript
[
  'shfm-web-admin-role-template',
  'shfm-web-admin-role-template-2.0.0',
  'ccm-mobile-admin-role-template',
  'shfm-web-data-monitor-role-template-1.4.0',
  ...
]
```

### Step 2: Prepare Access Request File

1. **Obtain the user access request** (Excel file from business team)

2. **Rename the file** to `access_request.xlsx`

3. **Place the file** in: `input_files/access_request_file/access_request.xlsx`

**Required Excel Columns**:
| Column Name | Description | Example |
|------------|-------------|---------|
| Email | User email address | user@example.com |
| First Name | User's first name | John |
| Last Name | User's last name | Doe |
| Environment | Target environment | Dev, QA, Production |
| SHFM | SHFM access level | Data Monitor, Web Program Admin, Both, NO |
| CCM | CCM access level | Data Monitor, Program Admin, Both, NO |
| CPM Mobile App | CPM Mobile access | Data Monitor, Program Admin, Both, NO |
| Customer Admin | Customer admin access | Customer Admin, NO |
| Institution Id | Institution ID | 12345 or XXXXXXX (placeholder) |
| Program Id | Program ID | 67890 or XXXXXXX (placeholder) |

**Valid Access Levels**:
- `Data Monitor` - Read-only access
- `Program Admin` - Full administrative access
- `Web Program Admin` - Web-specific admin (SHFM only)
- `Both` - Combines admin + data monitor roles
- `Customer Admin` - Customer administration
- `NO` - No access (default for empty cells)

## 🚀 Usage

### Generate All Commands (Recommended)
```bash
npm run all
```
This runs all 5 command generators in sequence.

### Generate Individual Command Types

1. **Role Assignment Commands**:
   ```bash
   npm run dev
   ```
   Generates `dev_commands.txt` with role assignment commands

2. **Evaluation Commands**:
   ```bash
   npm run evaluate
   ```
   Generates `evaluate_commands.txt` to check user access

3. **Registration Commands**:
   ```bash
   npm run register
   ```
   Generates `register_commands.txt` to register new users

4. **Invitation Commands**:
   ```bash
   npm run invite
   ```
   Generates `invite_commands.txt` to invite users (excludes @analog.com)

5. **Get User Commands**:
   ```bash
   npm run get-user
   ```
   Generates `get_user_commands.txt` to retrieve user information

## 📤 Output Files

All output files are generated in the `output_files/` directory:

### Command Files
- **dev_commands.txt**: Role assignment commands
- **evaluate_commands.txt**: User evaluation commands
- **register_commands.txt**: User registration commands
- **invite_commands.txt**: User invitation commands
- **get_user_commands.txt**: Get user information commands

### Log Files
- **process.log**: Execution summary (~30 lines, key events only)
- **errors.log**: Detailed error logs with stack traces

**Example Command Output** (`dev_commands.txt`):
```bash
# Request 1/4: john.doe@example.com - Dev Environment
# Requested Access: SHFM: Data Monitor, CCM: Program Admin
dhc-utils auth add-role john.doe@example.com "{\"templateId\":\"shfm-web-data-monitor-role-template-1.4.0\",\"institutionId\":\"12345\",\"programId\":\"67890\"}"
dhc-utils auth add-role john.doe@example.com "{\"templateId\":\"ccm-web-admin-role-template-2.1.0\",\"institutionId\":\"12345\",\"programId\":\"67890\"}"

# Request 2/4: jane.smith@example.com - QA Environment
...
```

## 📝 Logging System

The system implements a **three-tier logging system**:

### 1. Console Output (Ultra-Minimal)
- Shows only start/completion messages
- No verbose details during processing
- Clean, uncluttered terminal output

### 2. Process Log (`process.log`)
- Contains ~30 lines of key execution steps
- Summarizes processing statistics
- Perfect for quick review of what happened

### 3. Error Log (`errors.log`)
- Detailed error messages with stack traces
- Only populated when errors occur
- Essential for troubleshooting

## 📁 Project Structure

```
dhc-utils-script-generation/
├── config.json                          # Environment configuration
├── config_loader.ts                     # TypeScript loader that reads `config.json` and interpolates `.env` vars
├── package.json                         # npm scripts and dependencies
├── tsconfig.json                        # TypeScript configuration
├── README.md                            # This file
├── input_files/
│   ├── access_request_file/
│   │   └── access_request.xlsx          # User access requests
│   └── role_templates/
│       ├── Dev_role_templates.txt       # Dev environment templates
│       ├── Pilot.txt                    # Pilot environment templates
│       ├── Production_role_templates.txt # Production templates
│       ├── QA_role_templates.txt        # QA environment templates
│       ├── QA2_role_templates.txt       # QA2 environment templates
│       └── SysQA_role_templates.txt     # SysQA environment templates
├── output_files/
│   ├── dev_commands.txt                 # Generated role commands
│   ├── evaluate_commands.txt            # Generated evaluate commands
│   ├── register_commands.txt            # Generated register commands
│   ├── invite_commands.txt              # Generated invite commands
│   ├── get_user_commands.txt            # Generated get-user commands
│   ├── process.log                      # Execution summary log
│   └── errors.log                       # Error details log
└── src/
    ├── constants.ts                     # Centralized constants (155 lines)
    ├── index.ts                         # Main entry point (role commands)
    ├── generate_evaluate_commands.ts    # Evaluate command generator
    ├── generate_register_commands.ts    # Register command generator
    ├── generate_invite_commands.ts      # Invite command generator
    ├── generate_get_user_commands.ts    # Get-user command generator
    └── utility/
        ├── read_xlsx_data.ts            # File reader (Excel/txt)
        ├── logger.ts                    # Three-tier logging system
        ├── access_request_parser.ts     # Excel parser
        ├── command_generator.ts         # Command builder
        ├── environment_mapper.ts        # Environment→template mapper
        ├── role_template_loader.ts      # Template loader
        ├── template_processor.ts        # Version filtering
        ├── request_formatter.ts         # Access request formatter
        ├── request_processor.ts         # Request orchestrator
        ├── permission_config.ts         # Permission constants
        ├── permission_validator.ts      # Permission validation
        ├── template_pattern_builder.ts  # Template pattern builder
        ├── template_matcher.ts          # Template matching logic
        └── permission_matcher.ts        # Permission orchestration
```

## 🔄 Command Types

### 1. Role Assignment Commands (`npm run dev`)
**Purpose**: Assign roles to users based on access requests

**Command Format**:
```bash
dhc-utils auth add-role <email> "<escaped-json>"
```

**Example**:
```bash
dhc-utils auth add-role john.doe@example.com "{\"templateId\":\"shfm-web-admin-role-template-2.0.0\",\"institutionId\":\"12345\",\"programId\":\"67890\"}"
```

### 2. Evaluation Commands (`npm run evaluate`)
**Purpose**: Evaluate/check user access permissions

**Command Format**:
```bash
dhc-utils auth evaluate <email>
```

**Example**:
```bash
dhc-utils auth evaluate john.doe@example.com
```

### 3. Registration Commands (`npm run register`)
**Purpose**: Register new users in the system

**Command Format**:
```bash
dhc-utils auth register <email> <first-name> <last-name>
```

**Example**:
```bash
dhc-utils auth register john.doe@example.com John Doe
```

### 4. Invitation Commands (`npm run invite`)
**Purpose**: Invite external users (excludes @analog.com)

**Command Format**:
```bash
dhc-utils auth invite <email> <first-name> <last-name> <environment-url>
```

**Example**:
```bash
dhc-utils auth invite john.doe@example.com John Doe https://dev.example.com
```

**Note**: Users with @analog.com emails are automatically excluded from invitation commands.

### 5. Get User Commands (`npm run get-user`)
**Purpose**: Retrieve user information

**Command Format**:
```bash
dhc-utils auth get-user <email>
```

**Example**:
```bash
dhc-utils auth get-user john.doe@example.com
```

## 🔍 How It Works

### Processing Flow

1. **Initialization**
   - Loads configuration from `config.json` via `config_loader.ts` (supports `${ENV_VAR}` placeholders resolved from a `.env` file)
   - Initializes logging system
   - Clears previous logs

2. **Read Access Requests**
   - Parses Excel file (`access_request.xlsx`)
   - Trims all cell values
   - Replaces empty cells with "NO"
   - Extracts user information and permissions

3. **Load Role Templates**
   - Reads environment-specific template files
   - Parses JavaScript array format
   - Stores templates for matching

4. **Filter Template Versions**
   - Groups templates by base name
   - Compares versions (supports X.Y.Z and -X formats)
   - Selects only the latest version of each template

5. **Match Permissions to Templates**
   - For each user request:
     - Validates access levels
     - Builds template patterns based on permissions
     - Matches patterns to available templates
     - Handles special cases (SHFM "Both", Combined templates)

6. **Generate Commands**
   - Creates dhc-utils commands with proper JSON escaping
   - Groups commands by user and request
   - Adds comments for readability

7. **Write Output Files**
   - Writes commands to `.txt` files
   - Logs summary statistics
   - Reports success/failure

### Template Matching Logic

**Pattern Building Rules**:
- **Data Monitor**: `{component}-{platform}-data-monitor-role-template`
- **Program Admin**: `{component}-{platform}-admin-role-template`
- **Web Program Admin** (SHFM): `shfm-web-admin-role-template` (special case)
- **Both**: Combines admin + data-monitor templates
- **Customer Admin**: `customer-admin-role-template`

**Special Cases**:
1. **SHFM "Web Program Admin"**: Matches only `shfm-web-admin-role-template` (not program-admin)
2. **SHFM "Both"**: Matches `shfm-web-admin-role-template` + `shfm-web-data-monitor-role-template`
3. **CPM Web Combined**: Tries `cpm-web-program-admin-role-template`, falls back to `cpm-autocomplete-admin-role-template`

### Version Filtering Examples

**Input Templates**:
```javascript
[
  'shfm-web-admin-role-template',        // No version
  'shfm-web-admin-role-template-2.0.0',  // Version 2.0.0
  'shfm-web-admin-role-template-1.5.0',  // Version 1.5.0
  'ccm-mobile-admin-role-template-3',    // Version -3
  'ccm-mobile-admin-role-template-2'     // Version -2
]
```

**Output (Latest Only)**:
```javascript
[
  'shfm-web-admin-role-template-2.0.0',  // Latest of shfm-web-admin
  'ccm-mobile-admin-role-template-3'     // Latest of ccm-mobile-admin
]
```

## ❗ Troubleshooting

### Common Issues

#### 1. "Template not found" Error
**Problem**: System can't find matching role template

**Solutions**:
- Verify role templates are up to date (run `dhc-utils auth role-templates list` on bastion)
- Check template file paths in `config.json`
- Ensure template files contain valid JavaScript arrays
- Review `errors.log` for specific template names being searched

#### 2. Empty Output Files
**Problem**: Command files are generated but empty

**Solutions**:
- Check `access_request.xlsx` has data in correct columns
- Verify environment names match exactly (Dev, Pilot, Production, QA, QA2, SysQA)
- Review `process.log` for parsing issues
- Ensure Excel file is not corrupted

#### 3. JSON Escaping Issues
**Problem**: Commands have improperly escaped JSON

**Solutions**:
- Don't manually edit command files - regenerate them
- Ensure you're using the latest version of the script
- Check that `command_generator.ts` is unmodified

#### 4. Missing Role Templates
**Problem**: New templates added to bastion but not being used

**Solutions**:
- Re-run `dhc-utils auth role-templates list` on bastion
- Copy fresh output to appropriate template file
- Delete `output_files/` and regenerate commands

#### 5. Compilation Errors
**Problem**: TypeScript compilation fails

**Solutions**:
```bash
# Clean install dependencies
rm -rf node_modules package-lock.json
npm install

# Verify TypeScript version
npm list typescript

# Check for syntax errors
npx tsc --noEmit
```

#### 6. Permission Denied Errors
**Problem**: Can't write to output_files/

**Solutions**:
- Check folder permissions
- Ensure `output_files/` directory exists
- Run with appropriate user permissions

### Debug Mode

For detailed debugging, temporarily modify `logger.ts`:
```typescript
// Change this line in logger.ts
log(message, true, true);  // Logs to both file and console
```

Then run:
```bash
npm run dev
```

This will show all processing steps in the console.

### Getting Help

1. **Check Logs**:
   - `output_files/process.log` - Execution summary
   - `output_files/errors.log` - Detailed errors

2. **Verify Input Files**:
   - Ensure `access_request.xlsx` has all required columns
   - Verify template files are valid JavaScript arrays

3. **Test Individual Components**:
   ```bash
   npm run dev       # Test role assignment only
   npm run evaluate  # Test evaluate commands only
   ```

4. **Review Configuration**:
   - Check `config.json` for correct paths
   - Verify environment names match template files

## 📊 Example Workflow

### Complete End-to-End Example

**Scenario**: Process 2 users requesting access to Dev environment

#### Step 1: Update Role Templates
```bash
# Connect to Dev bastion
ssh dev-bastion-host

# Get latest templates
dhc-utils auth role-templates list

# Output copied to: input_files/role_templates/Dev_role_templates.txt
```

#### Step 2: Prepare Access Request
Excel file content (`access_request.xlsx`):

| Email | First Name | Last Name | Environment | SHFM | CCM | CPM Mobile App | Customer Admin | Institution Id | Program Id |
|-------|-----------|-----------|-------------|------|-----|----------------|----------------|----------------|-----------|
| john.doe@example.com | John | Doe | Dev | Data Monitor | Program Admin | NO | NO | 12345 | 67890 |
| jane.smith@example.com | Jane | Smith | Dev | Web Program Admin | Data Monitor | NO | Customer Admin | XXXXXXX | XXXXXXX |

#### Step 3: Generate Commands
```bash
npm run all
```

#### Step 4: Review Output
**Console Output**:
```
=== Script Execution Started ===
=== Script Execution Completed ===
Total commands generated: 4
✓ Generated 4 commands successfully
```

**Generated File** (`output_files/dev_commands.txt`):
```bash
# Request 1/2: john.doe@example.com - Dev Environment
# Requested Access: SHFM: Data Monitor, CCM: Program Admin
dhc-utils auth add-role john.doe@example.com "{\"templateId\":\"shfm-web-data-monitor-role-template-1.4.0\",\"institutionId\":\"12345\",\"programId\":\"67890\"}"
dhc-utils auth add-role john.doe@example.com "{\"templateId\":\"ccm-web-admin-role-template-2.1.0\",\"institutionId\":\"12345\",\"programId\":\"67890\"}"

# Request 2/2: jane.smith@example.com - Dev Environment
# Requested Access: SHFM: Web Program Admin, CCM: Data Monitor, Customer Admin: Customer Admin
dhc-utils auth add-role jane.smith@example.com "{\"templateId\":\"shfm-web-admin-role-template-2.0.0\",\"institutionId\":\"XXXXXXX\",\"programId\":\"XXXXXXX\"}"
dhc-utils auth add-role jane.smith@example.com "{\"templateId\":\"ccm-web-data-monitor-role-template-1.3.0\",\"institutionId\":\"XXXXXXX\",\"programId\":\"XXXXXXX\"}"
dhc-utils auth add-role jane.smith@example.com "{\"templateId\":\"customer-admin-role-template-1.0.0\",\"institutionId\":\"XXXXXXX\",\"programId\":\"XXXXXXX\"}"
```

#### Step 5: Execute Commands on Bastion
```bash
# Copy commands from output_files/dev_commands.txt
# Paste and execute on Dev bastion
dhc-utils auth add-role john.doe@example.com "{\"templateId\":\"shfm-web-data-monitor-role-template-1.4.0\",\"institutionId\":\"12345\",\"programId\":\"67890\"}"
# ... (continue with remaining commands)
```

## 🔐 Security Notes

- **Placeholder IDs**: Use `XXXXXXX` for Institution/Program IDs when actual values are not available
- **Email Validation**: System processes all emails without validation - ensure accuracy in input file
- **Template Access**: Requires bastion access to retrieve role templates
- **Command Execution**: Always verify commands before executing on production environments
- **Sensitive Data**: Input files may contain PII - handle according to your organization's policies

## 🚧 Maintenance

### Adding New Environments

1. **Update `config.json`**:
   ```json
   {
     "inputFiles": {
       "roleTemplates": {
         "NewEnv": "./input_files/role_templates/NewEnv_role_templates.txt"
       }
     }
   }
   ```

2. **Add template file**: Create `input_files/role_templates/NewEnv_role_templates.txt`

3. **Update `src/constants.ts`**:
   ```typescript
   export const ENVIRONMENTS = {
     // ... existing
     NEW_ENV: 'NewEnv'
   };
   ```

### Adding New Permission Types

1. **Update `src/constants.ts`**:
   ```typescript
   export const ACCESS_LEVELS = {
     // ... existing
     NEW_TYPE: 'New Type'
   };
   ```

2. **Update `src/utility/template_pattern_builder.ts`** to handle new permission logic

3. **Update Excel template** to include new column

---

**Version**: 1.0.0  
**Last Updated**: December 8, 2025  
**TypeScript Version**: 5.9.3  
**Node Version**: v14+
