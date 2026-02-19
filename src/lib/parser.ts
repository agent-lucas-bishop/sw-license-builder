import { OptionsFileState, LicenseRule, UserGroup, HostGroup, DEFAULT_STATE } from "./types";

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

export function parseOptionsFile(content: string): OptionsFileState {
  const state: OptionsFileState = {
    groups: [],
    hostGroups: [],
    rules: [],
    headerComment: "",
  };

  const lines = content.split("\n");
  const headerLines: string[] = [];
  let inHeader = true;

  for (const rawLine of lines) {
    const line = rawLine.trim();

    // Collect header comments
    if (inHeader && (line.startsWith("#") || line === "")) {
      headerLines.push(rawLine);
      continue;
    }
    inHeader = false;

    // Skip empty lines and comments
    if (line === "" || line.startsWith("#")) continue;

    const parts = line.split(/\s+/);
    const keyword = parts[0].toUpperCase();

    try {
      switch (keyword) {
        case "GROUP": {
          if (parts.length >= 3) {
            state.groups.push({
              id: generateId(),
              name: parts[1],
              members: parts.slice(2),
            });
          }
          break;
        }
        case "HOST_GROUP": {
          if (parts.length >= 3) {
            state.hostGroups.push({
              id: generateId(),
              name: parts[1],
              members: parts.slice(2),
            });
          }
          break;
        }
        case "INCLUDE":
        case "EXCLUDE":
        case "INCLUDE_BORROW":
        case "EXCLUDE_BORROW": {
          if (parts.length >= 4) {
            state.rules.push({
              id: generateId(),
              type: keyword as LicenseRule["type"],
              feature: parts[1],
              targetType: parts[2].toUpperCase() as LicenseRule["targetType"],
              target: parts[3],
              enabled: true,
            });
          }
          break;
        }
        case "INCLUDEALL":
        case "EXCLUDEALL": {
          if (parts.length >= 2) {
            // Parse: INCLUDEALL TYPE target
            let targetType: LicenseRule["targetType"] = "USER";
            let target = parts[1];
            if (parts.length >= 3) {
              targetType = parts[1].toUpperCase() as LicenseRule["targetType"];
              target = parts[2];
            }
            state.rules.push({
              id: generateId(),
              type: keyword as LicenseRule["type"],
              feature: "",
              targetType,
              target,
              enabled: true,
            });
          }
          break;
        }
        case "RESERVE": {
          if (parts.length >= 5) {
            state.rules.push({
              id: generateId(),
              type: "RESERVE",
              count: parseInt(parts[1], 10),
              feature: parts[2],
              targetType: parts[3].toUpperCase() as LicenseRule["targetType"],
              target: parts[4],
              enabled: true,
            });
          }
          break;
        }
        case "MAX": {
          if (parts.length >= 5) {
            state.rules.push({
              id: generateId(),
              type: "MAX",
              count: parseInt(parts[1], 10),
              feature: parts[2],
              targetType: parts[3].toUpperCase() as LicenseRule["targetType"],
              target: parts[4],
              enabled: true,
            });
          }
          break;
        }
        case "TIMEOUT": {
          if (parts.length >= 3) {
            state.rules.push({
              id: generateId(),
              type: "TIMEOUT",
              feature: parts[1],
              timeout: parseInt(parts[2], 10),
              target: "",
              targetType: "USER",
              enabled: true,
            });
          }
          break;
        }
      }
    } catch {
      // Skip malformed lines
    }
  }

  state.headerComment = headerLines.join("\n");
  return state;
}
