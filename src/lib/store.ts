"use client";

import { useState, useCallback } from "react";
import { OptionsFileState, LicenseRule, UserGroup, HostGroup, DEFAULT_STATE } from "./types";

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

export function useOptionsStore(initial?: OptionsFileState) {
  const [state, setState] = useState<OptionsFileState>(initial ?? { ...DEFAULT_STATE });

  const addGroup = useCallback((name: string, members: string[]) => {
    setState((s) => ({
      ...s,
      groups: [...s.groups, { id: generateId(), name, members }],
    }));
  }, []);

  const updateGroup = useCallback((id: string, updates: Partial<UserGroup>) => {
    setState((s) => ({
      ...s,
      groups: s.groups.map((g) => (g.id === id ? { ...g, ...updates } : g)),
    }));
  }, []);

  const removeGroup = useCallback((id: string) => {
    setState((s) => ({ ...s, groups: s.groups.filter((g) => g.id !== id) }));
  }, []);

  const addHostGroup = useCallback((name: string, members: string[]) => {
    setState((s) => ({
      ...s,
      hostGroups: [...s.hostGroups, { id: generateId(), name, members }],
    }));
  }, []);

  const updateHostGroup = useCallback((id: string, updates: Partial<HostGroup>) => {
    setState((s) => ({
      ...s,
      hostGroups: s.hostGroups.map((g) => (g.id === id ? { ...g, ...updates } : g)),
    }));
  }, []);

  const removeHostGroup = useCallback((id: string) => {
    setState((s) => ({ ...s, hostGroups: s.hostGroups.filter((g) => g.id !== id) }));
  }, []);

  const addRule = useCallback((rule: Omit<LicenseRule, "id">) => {
    setState((s) => ({
      ...s,
      rules: [...s.rules, { ...rule, id: generateId() }],
    }));
  }, []);

  const updateRule = useCallback((id: string, updates: Partial<LicenseRule>) => {
    setState((s) => ({
      ...s,
      rules: s.rules.map((r) => (r.id === id ? { ...r, ...updates } : r)),
    }));
  }, []);

  const removeRule = useCallback((id: string) => {
    setState((s) => ({ ...s, rules: s.rules.filter((r) => r.id !== id) }));
  }, []);

  const moveRule = useCallback((id: string, direction: "up" | "down") => {
    setState((s) => {
      const idx = s.rules.findIndex((r) => r.id === id);
      if (idx === -1) return s;
      const newIdx = direction === "up" ? idx - 1 : idx + 1;
      if (newIdx < 0 || newIdx >= s.rules.length) return s;
      const rules = [...s.rules];
      [rules[idx], rules[newIdx]] = [rules[newIdx], rules[idx]];
      return { ...s, rules };
    });
  }, []);

  const loadState = useCallback((newState: OptionsFileState) => {
    setState(newState);
  }, []);

  const clearAll = useCallback(() => {
    setState({ ...DEFAULT_STATE });
  }, []);

  return {
    state,
    addGroup, updateGroup, removeGroup,
    addHostGroup, updateHostGroup, removeHostGroup,
    addRule, updateRule, removeRule, moveRule,
    loadState, clearAll,
  };
}
