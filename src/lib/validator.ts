import { OptionsFileState, ValidationError, LicenseRule } from "./types";
import { SOLIDWORKS_FEATURES } from "./features";

export function validateState(state: OptionsFileState): ValidationError[] {
  const errors: ValidationError[] = [];
  const featureCodes = new Set(SOLIDWORKS_FEATURES.map((f) => f.code.toLowerCase()));
  const groupNames = new Set(state.groups.map((g) => g.name));
  const hostGroupNames = new Set(state.hostGroups.map((g) => g.name));

  // Validate groups
  for (const group of state.groups) {
    if (!group.name.trim()) {
      errors.push({ field: "group", message: `Group has empty name`, severity: "error" });
    }
    if (group.members.length === 0) {
      errors.push({ field: "group", message: `Group "${group.name}" has no members`, severity: "warning" });
    }
    if (/\s/.test(group.name)) {
      errors.push({ field: "group", message: `Group name "${group.name}" contains spaces`, severity: "error" });
    }
  }

  // Validate host groups
  for (const group of state.hostGroups) {
    if (!group.name.trim()) {
      errors.push({ field: "hostGroup", message: `Host group has empty name`, severity: "error" });
    }
    if (group.members.length === 0) {
      errors.push({ field: "hostGroup", message: `Host group "${group.name}" has no members`, severity: "warning" });
    }
  }

  // Validate rules
  for (const rule of state.rules) {
    if (!rule.enabled) continue;

    // Check feature code
    if (rule.type !== "INCLUDEALL" && rule.type !== "EXCLUDEALL" && rule.type !== "TIMEOUT") {
      if (!rule.feature.trim()) {
        errors.push({ ruleId: rule.id, field: "feature", message: "Feature code is required", severity: "error" });
      } else if (!featureCodes.has(rule.feature.toLowerCase())) {
        errors.push({
          ruleId: rule.id,
          field: "feature",
          message: `Unknown feature code "${rule.feature}" — may still work if valid in your license`,
          severity: "warning",
        });
      }
    }

    // TIMEOUT needs feature
    if (rule.type === "TIMEOUT") {
      if (!rule.feature.trim()) {
        errors.push({ ruleId: rule.id, field: "feature", message: "Feature code is required for TIMEOUT", severity: "error" });
      }
      if (!rule.timeout || rule.timeout < 0) {
        errors.push({ ruleId: rule.id, field: "timeout", message: "Timeout must be a positive number (seconds)", severity: "error" });
      }
    }

    // Check target
    if (rule.type !== "TIMEOUT") {
      if (!rule.target.trim()) {
        errors.push({ ruleId: rule.id, field: "target", message: "Target is required", severity: "error" });
      }

      // Verify group references
      if (rule.targetType === "GROUP" && !groupNames.has(rule.target)) {
        errors.push({
          ruleId: rule.id,
          field: "target",
          message: `Group "${rule.target}" is not defined`,
          severity: "error",
        });
      }
      if (rule.targetType === "HOST_GROUP" && !hostGroupNames.has(rule.target)) {
        errors.push({
          ruleId: rule.id,
          field: "target",
          message: `Host group "${rule.target}" is not defined`,
          severity: "error",
        });
      }
    }

    // Check count for RESERVE and MAX
    if (rule.type === "RESERVE" || rule.type === "MAX") {
      if (!rule.count || rule.count < 1) {
        errors.push({ ruleId: rule.id, field: "count", message: "Count must be at least 1", severity: "error" });
      }
    }

    // Check for conflicts
    if (rule.type === "INCLUDE" || rule.type === "EXCLUDE") {
      const conflictType = rule.type === "INCLUDE" ? "EXCLUDE" : "INCLUDE";
      const conflict = state.rules.find(
        (r) => r.enabled && r.type === conflictType && r.feature === rule.feature && r.target === rule.target && r.targetType === rule.targetType
      );
      if (conflict) {
        errors.push({
          ruleId: rule.id,
          field: "type",
          message: `Conflicts with ${conflictType} rule for same feature and target`,
          severity: "warning",
        });
      }
    }
  }

  return errors;
}
