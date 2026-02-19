import { OptionsFileState, LicenseRule } from "./types";

export function generateOptionsFile(state: OptionsFileState): string {
  const lines: string[] = [];

  // Header comment
  if (state.headerComment) {
    state.headerComment.split("\n").forEach((line) => {
      if (line.trim() && !line.startsWith("#")) {
        lines.push(`# ${line}`);
      } else {
        lines.push(line);
      }
    });
    lines.push("");
  }

  // User Groups
  if (state.groups.length > 0) {
    lines.push("# ============================================");
    lines.push("# User Groups");
    lines.push("# ============================================");
    lines.push("");
    for (const group of state.groups) {
      lines.push(`GROUP ${group.name} ${group.members.join(" ")}`);
    }
    lines.push("");
  }

  // Host Groups
  if (state.hostGroups.length > 0) {
    lines.push("# ============================================");
    lines.push("# Host Groups");
    lines.push("# ============================================");
    lines.push("");
    for (const group of state.hostGroups) {
      lines.push(`HOST_GROUP ${group.name} ${group.members.join(" ")}`);
    }
    lines.push("");
  }

  // Rules grouped by type
  const enabledRules = state.rules.filter((r) => r.enabled);
  const rulesByType: Record<string, LicenseRule[]> = {};
  for (const rule of enabledRules) {
    if (!rulesByType[rule.type]) rulesByType[rule.type] = [];
    rulesByType[rule.type].push(rule);
  }

  const typeOrder = ["INCLUDEALL", "EXCLUDEALL", "INCLUDE", "EXCLUDE", "INCLUDE_BORROW", "EXCLUDE_BORROW", "RESERVE", "MAX", "TIMEOUT"];

  for (const type of typeOrder) {
    const rules = rulesByType[type];
    if (!rules || rules.length === 0) continue;

    lines.push("# ============================================");
    lines.push(`# ${formatRuleTypeHeader(type)} Rules`);
    lines.push("# ============================================");
    lines.push("");

    for (const rule of rules) {
      if (rule.comment) {
        lines.push(`# ${rule.comment}`);
      }
      lines.push(formatRule(rule));
    }
    lines.push("");
  }

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

function formatRuleTypeHeader(type: string): string {
  const map: Record<string, string> = {
    INCLUDEALL: "Include All",
    EXCLUDEALL: "Exclude All",
    INCLUDE: "Include",
    EXCLUDE: "Exclude",
    INCLUDE_BORROW: "Include Borrow",
    EXCLUDE_BORROW: "Exclude Borrow",
    RESERVE: "Reserve",
    MAX: "Max",
    TIMEOUT: "Timeout",
  };
  return map[type] || type;
}

function formatRule(rule: LicenseRule): string {
  const targetPrefix = getTargetPrefix(rule.targetType);
  const targetStr = `${targetPrefix}${rule.target}`;

  switch (rule.type) {
    case "INCLUDEALL":
      return `INCLUDEALL ${targetStr}`;
    case "EXCLUDEALL":
      return `EXCLUDEALL ${targetStr}`;
    case "INCLUDE":
      return `INCLUDE ${rule.feature} ${rule.targetType} ${rule.target}`;
    case "EXCLUDE":
      return `EXCLUDE ${rule.feature} ${rule.targetType} ${rule.target}`;
    case "INCLUDE_BORROW":
      return `INCLUDE_BORROW ${rule.feature} ${rule.targetType} ${rule.target}`;
    case "EXCLUDE_BORROW":
      return `EXCLUDE_BORROW ${rule.feature} ${rule.targetType} ${rule.target}`;
    case "RESERVE":
      return `RESERVE ${rule.count || 1} ${rule.feature} ${rule.targetType} ${rule.target}`;
    case "MAX":
      return `MAX ${rule.count || 1} ${rule.feature} ${rule.targetType} ${rule.target}`;
    case "TIMEOUT":
      return `TIMEOUT ${rule.feature} ${rule.timeout || 3600}`;
    default:
      return `# Unknown rule type: ${rule.type}`;
  }
}

function getTargetPrefix(targetType: string): string {
  // For formatting display only
  return "";
}
