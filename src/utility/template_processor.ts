interface RoleTemplate {
  id: number;
  name: string;
  schemaRequired: string[];
}

/** Extracts version from template name: "name-1.0.0" or "name-1" */
function extractVersion(templateName: string): number[] | null {
  const fullMatch = templateName.match(/-(\d+)\.(\d+)\.(\d+)$/);
  if (fullMatch) {
    return [parseInt(fullMatch[1]), parseInt(fullMatch[2]), parseInt(fullMatch[3])];
  }
  
  const singleMatch = templateName.match(/-(\d+)$/);
  return singleMatch ? [parseInt(singleMatch[1]), 0, 0] : null;
}

/** Removes version suffix from template name */
function getBaseName(templateName: string): string {
  return templateName.replace(/-\d+(\.\d+\.\d+)?$/, '');
}

/** Compares two version arrays: 1 if v1 > v2, -1 if v1 < v2, 0 if equal */
function compareVersions(v1: number[], v2: number[]): number {
  for (let i = 0; i < 3; i++) {
    if (v1[i] !== v2[i]) return v1[i] > v2[i] ? 1 : -1;
  }
  return 0;
}

/** Returns only the latest version of each template */
export function getLatestTemplates(templates: RoleTemplate[]): RoleTemplate[] {
  const templateGroups = new Map<string, RoleTemplate[]>();
  
  // Group by base name
  templates.forEach(template => {
    const baseName = getBaseName(template.name);
    if (!templateGroups.has(baseName)) {
      templateGroups.set(baseName, []);
    }
    templateGroups.get(baseName)!.push(template);
  });
  
  // Select latest from each group
  const latestTemplates: RoleTemplate[] = [];
  templateGroups.forEach(group => {
    let latest = group[0];
    let latestVersion = extractVersion(latest.name);
    
    for (let i = 1; i < group.length; i++) {
      const currentVersion = extractVersion(group[i].name);
      
      if (!currentVersion) continue;
      if (!latestVersion || compareVersions(currentVersion, latestVersion) > 0) {
        latest = group[i];
        latestVersion = currentVersion;
      }
    }
    
    latestTemplates.push(latest);
  });
  
  return latestTemplates;
}

/** Finds latest version of template matching name pattern */
export function findLatestTemplateByName(templates: RoleTemplate[], namePattern: string): RoleTemplate | null {
  const baseName = getBaseName(namePattern.toLowerCase());
  const matchingTemplates = templates.filter(t => 
    getBaseName(t.name.toLowerCase()) === baseName
  );
  
  return matchingTemplates.length > 0 ? getLatestTemplates(matchingTemplates)[0] : null;
}

/** Extracts id, name, schemaRequired and returns only latest versions */
export function processRoleTemplates(roleTemplates: any[]): RoleTemplate[] {
  const processedTemplates = roleTemplates.map((template: any) => {
    let schemaRequired: string[] = [];
    try {
      const parsedSchema = JSON.parse(template.schema);
      schemaRequired = parsedSchema.required || [];
    } catch {}
    
    return {
      id: template.id,
      name: template.name,
      schemaRequired
    };
  });
  
  return getLatestTemplates(processedTemplates);
}
