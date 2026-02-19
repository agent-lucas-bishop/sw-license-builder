"use client";

import React, { useState, useMemo, useCallback, useRef } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useOptionsStore } from "@/lib/store";
import { SOLIDWORKS_FEATURES, searchFeatures, FEATURE_CATEGORIES, type FeatureInfo } from "@/lib/features";
import { generateOptionsFile } from "@/lib/generator";
import { parseOptionsFile } from "@/lib/parser";
import { validateState } from "@/lib/validator";
import { TEMPLATES } from "@/lib/templates";
import type { LicenseRule, RuleType, ValidationError } from "@/lib/types";
import {
  Plus, Trash2, ChevronUp, ChevronDown, Download, Upload, Copy, Search,
  AlertTriangle, AlertCircle, Check, FileText, Users, Monitor, Shield,
  Settings, BookTemplate, Eye, EyeOff, RotateCcw, Zap
} from "lucide-react";

// ─────────────────────────────────────────────
// Feature Picker Component
// ─────────────────────────────────────────────
function FeaturePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const results = search ? searchFeatures(search) : SOLIDWORKS_FEATURES;
  const selected = SOLIDWORKS_FEATURES.find((f) => f.code === value);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
      >
        <span className={selected ? "text-foreground" : "text-muted-foreground"}>
          {selected ? `${selected.code} — ${selected.name}` : "Select feature..."}
        </span>
        <Search className="h-4 w-4 opacity-50" />
      </button>
      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover shadow-lg">
          <div className="p-2">
            <Input
              placeholder="Search features..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>
          <ScrollArea className="h-64">
            <div className="p-1">
              {results.map((f) => (
                <button
                  key={f.code}
                  type="button"
                  onClick={() => { onChange(f.code); setOpen(false); setSearch(""); }}
                  className={`flex w-full items-start gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent ${value === f.code ? "bg-accent" : ""}`}
                >
                  <div className="flex-1 text-left">
                    <div className="font-mono text-xs text-primary">{f.code}</div>
                    <div className="font-medium">{f.name}</div>
                    <div className="text-xs text-muted-foreground">{f.description}</div>
                  </div>
                  <Badge variant="outline" className="text-[10px] shrink-0">{f.category}</Badge>
                </button>
              ))}
              {results.length === 0 && (
                <div className="px-2 py-4 text-center text-sm text-muted-foreground">No features found</div>
              )}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Rule Editor Row
// ─────────────────────────────────────────────
function RuleRow({
  rule, errors, groups, hostGroups,
  onUpdate, onRemove, onMove,
}: {
  rule: LicenseRule;
  errors: ValidationError[];
  groups: string[];
  hostGroups: string[];
  onUpdate: (id: string, u: Partial<LicenseRule>) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, dir: "up" | "down") => void;
}) {
  const ruleErrors = errors.filter((e) => e.ruleId === rule.id);
  const needsFeature = !["INCLUDEALL", "EXCLUDEALL"].includes(rule.type);
  const needsTarget = rule.type !== "TIMEOUT";
  const needsCount = ["RESERVE", "MAX"].includes(rule.type);
  const needsTimeout = rule.type === "TIMEOUT";

  return (
    <div className={`rounded-lg border p-4 space-y-3 transition-opacity ${!rule.enabled ? "opacity-50" : ""} ${ruleErrors.some(e => e.severity === "error") ? "border-red-500/50" : ""}`}>
      <div className="flex items-center gap-2 flex-wrap">
        <Select value={rule.type} onValueChange={(v) => onUpdate(rule.id, { type: v as RuleType })}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="INCLUDE">INCLUDE</SelectItem>
            <SelectItem value="EXCLUDE">EXCLUDE</SelectItem>
            <SelectItem value="INCLUDEALL">INCLUDEALL</SelectItem>
            <SelectItem value="EXCLUDEALL">EXCLUDEALL</SelectItem>
            <SelectItem value="RESERVE">RESERVE</SelectItem>
            <SelectItem value="MAX">MAX</SelectItem>
            <SelectItem value="TIMEOUT">TIMEOUT</SelectItem>
            <SelectItem value="INCLUDE_BORROW">INCLUDE_BORROW</SelectItem>
            <SelectItem value="EXCLUDE_BORROW">EXCLUDE_BORROW</SelectItem>
          </SelectContent>
        </Select>

        {needsCount && (
          <Input
            type="number"
            min={1}
            placeholder="Count"
            value={rule.count || ""}
            onChange={(e) => onUpdate(rule.id, { count: parseInt(e.target.value) || 0 })}
            className="w-20"
          />
        )}

        {needsTimeout && (
          <div className="flex items-center gap-1">
            <Input
              type="number"
              min={0}
              placeholder="Seconds"
              value={rule.timeout || ""}
              onChange={(e) => onUpdate(rule.id, { timeout: parseInt(e.target.value) || 0 })}
              className="w-28"
            />
            <span className="text-xs text-muted-foreground">sec</span>
          </div>
        )}

        <div className="flex items-center gap-1 ml-auto">
          <button onClick={() => onUpdate(rule.id, { enabled: !rule.enabled })} className="p-1.5 rounded hover:bg-accent" title={rule.enabled ? "Disable" : "Enable"}>
            {rule.enabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
          <button onClick={() => onMove(rule.id, "up")} className="p-1.5 rounded hover:bg-accent"><ChevronUp className="h-4 w-4" /></button>
          <button onClick={() => onMove(rule.id, "down")} className="p-1.5 rounded hover:bg-accent"><ChevronDown className="h-4 w-4" /></button>
          <button onClick={() => onRemove(rule.id)} className="p-1.5 rounded hover:bg-accent text-destructive"><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {needsFeature && (
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Feature</label>
            <FeaturePicker value={rule.feature} onChange={(v) => onUpdate(rule.id, { feature: v })} />
          </div>
        )}

        {needsTarget && (
          <>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Target Type</label>
              <Select value={rule.targetType} onValueChange={(v) => onUpdate(rule.id, { targetType: v as LicenseRule["targetType"] })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">User</SelectItem>
                  <SelectItem value="GROUP">User Group</SelectItem>
                  <SelectItem value="HOST">Host</SelectItem>
                  <SelectItem value="HOST_GROUP">Host Group</SelectItem>
                  <SelectItem value="INTERNET">Internet</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Target</label>
              {rule.targetType === "GROUP" ? (
                <Select value={rule.target} onValueChange={(v) => onUpdate(rule.id, { target: v })}>
                  <SelectTrigger><SelectValue placeholder="Select group..." /></SelectTrigger>
                  <SelectContent>
                    {groups.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                    {groups.length === 0 && <SelectItem value="" disabled>No groups defined</SelectItem>}
                  </SelectContent>
                </Select>
              ) : rule.targetType === "HOST_GROUP" ? (
                <Select value={rule.target} onValueChange={(v) => onUpdate(rule.id, { target: v })}>
                  <SelectTrigger><SelectValue placeholder="Select host group..." /></SelectTrigger>
                  <SelectContent>
                    {hostGroups.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                    {hostGroups.length === 0 && <SelectItem value="" disabled>No host groups defined</SelectItem>}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  placeholder={rule.targetType === "HOST" ? "hostname" : "username"}
                  value={rule.target}
                  onChange={(e) => onUpdate(rule.id, { target: e.target.value })}
                />
              )}
            </div>
          </>
        )}
      </div>

      <Input
        placeholder="Comment (optional)"
        value={rule.comment || ""}
        onChange={(e) => onUpdate(rule.id, { comment: e.target.value })}
        className="text-xs"
      />

      {ruleErrors.length > 0 && (
        <div className="space-y-1">
          {ruleErrors.map((e, i) => (
            <div key={i} className={`flex items-center gap-1.5 text-xs ${e.severity === "error" ? "text-red-400" : "text-yellow-400"}`}>
              {e.severity === "error" ? <AlertCircle className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
              {e.message}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────
export default function Home() {
  const store = useOptionsStore();
  const { state } = store;
  const [importText, setImportText] = useState("");
  const [featureSearch, setFeatureSearch] = useState("");
  const [copied, setCopied] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validationErrors = useMemo(() => validateState(state), [state]);
  const output = useMemo(() => generateOptionsFile(state), [state]);
  const errorCount = validationErrors.filter((e) => e.severity === "error").length;
  const warningCount = validationErrors.filter((e) => e.severity === "warning").length;

  const groupNames = state.groups.map((g) => g.name);
  const hostGroupNames = state.hostGroups.map((g) => g.name);

  const filteredFeatures = featureSearch ? searchFeatures(featureSearch) : SOLIDWORKS_FEATURES;

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [output]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([output], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sw_d.opt";
    a.click();
    URL.revokeObjectURL(url);
  }, [output]);

  const handleImport = useCallback(() => {
    if (!importText.trim()) return;
    const parsed = parseOptionsFile(importText);
    store.loadState(parsed);
    setImportText("");
    setImportDialogOpen(false);
  }, [importText, store]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const parsed = parseOptionsFile(text);
      store.loadState(parsed);
    };
    reader.readAsText(file);
  }, [store]);

  const handleTemplate = useCallback((templateId: string) => {
    const t = TEMPLATES.find((t) => t.id === templateId);
    if (t) {
      store.loadState(JSON.parse(JSON.stringify(t.state)));
      setTemplateDialogOpen(false);
    }
  }, [store]);

  const addNewRule = useCallback(() => {
    store.addRule({
      type: "INCLUDE",
      feature: "",
      target: "",
      targetType: "USER",
      enabled: true,
    });
  }, [store]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">SW License Builder</h1>
              <p className="text-xs text-muted-foreground">SolidWorks FlexNet Options File Visual Builder</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {errorCount > 0 && (
              <Badge variant="destructive" className="gap-1">
                <AlertCircle className="h-3 w-3" /> {errorCount} error{errorCount !== 1 ? "s" : ""}
              </Badge>
            )}
            {warningCount > 0 && (
              <Badge variant="outline" className="gap-1 text-yellow-400 border-yellow-400/50">
                <AlertTriangle className="h-3 w-3" /> {warningCount}
              </Badge>
            )}
            {errorCount === 0 && warningCount === 0 && state.rules.length > 0 && (
              <Badge variant="outline" className="gap-1 text-green-400 border-green-400/50">
                <Check className="h-3 w-3" /> Valid
              </Badge>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel — Builder */}
          <div className="lg:col-span-2 space-y-6">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              <Dialog open={templateDialogOpen} onOpenChange={setTemplateDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="default" className="gap-2">
                    <Zap className="h-4 w-4" /> Templates
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Load Template</DialogTitle>
                    <DialogDescription>Start from a common scenario. This will replace your current configuration.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {TEMPLATES.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => handleTemplate(t.id)}
                        className="w-full text-left rounded-lg border p-4 hover:bg-accent transition-colors"
                      >
                        <div className="font-medium">{t.name}</div>
                        <div className="text-sm text-muted-foreground mt-1">{t.description}</div>
                        <div className="flex gap-1 mt-2">
                          <Badge variant="secondary" className="text-[10px]">{t.state.rules.length} rules</Badge>
                          <Badge variant="secondary" className="text-[10px]">{t.state.groups.length} groups</Badge>
                        </div>
                      </button>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="default" className="gap-2">
                    <Upload className="h-4 w-4" /> Import
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Import Options File</DialogTitle>
                    <DialogDescription>Paste an existing options file or upload a file to parse it into the visual editor.</DialogDescription>
                  </DialogHeader>
                  <Textarea
                    placeholder="Paste your options file contents here..."
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    className="min-h-[200px] font-mono text-xs"
                  />
                  <DialogFooter className="gap-2">
                    <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="gap-2">
                      <FileText className="h-4 w-4" /> Upload File
                    </Button>
                    <input ref={fileInputRef} type="file" accept=".opt,.txt,.lic" className="hidden" onChange={handleFileUpload} />
                    <Button onClick={handleImport} disabled={!importText.trim()} className="gap-2">
                      <Upload className="h-4 w-4" /> Parse & Load
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Button variant="outline" size="default" className="gap-2" onClick={store.clearAll}>
                <RotateCcw className="h-4 w-4" /> Clear All
              </Button>

              <div className="flex-1" />

              <Button variant="outline" size="default" className="gap-2" onClick={handleCopy}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy"}
              </Button>
              <Button size="default" className="gap-2" onClick={handleDownload}>
                <Download className="h-4 w-4" /> Download .opt
              </Button>
            </div>

            <Tabs defaultValue="rules" className="space-y-4">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="rules" className="gap-1.5">
                  <Settings className="h-4 w-4" /> Rules
                  {state.rules.length > 0 && <Badge variant="secondary" className="ml-1 text-[10px]">{state.rules.length}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="groups" className="gap-1.5">
                  <Users className="h-4 w-4" /> Groups
                  {state.groups.length > 0 && <Badge variant="secondary" className="ml-1 text-[10px]">{state.groups.length}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="hosts" className="gap-1.5">
                  <Monitor className="h-4 w-4" /> Host Groups
                  {state.hostGroups.length > 0 && <Badge variant="secondary" className="ml-1 text-[10px]">{state.hostGroups.length}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="features" className="gap-1.5">
                  <Search className="h-4 w-4" /> Features
                </TabsTrigger>
              </TabsList>

              {/* Rules Tab */}
              <TabsContent value="rules" className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">License Rules</h2>
                    <p className="text-sm text-muted-foreground">Define who can access which license features</p>
                  </div>
                  <Button onClick={addNewRule} className="gap-2">
                    <Plus className="h-4 w-4" /> Add Rule
                  </Button>
                </div>

                {state.rules.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <Settings className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium mb-2">No rules yet</h3>
                      <p className="text-muted-foreground mb-4">Add license rules or load a template to get started.</p>
                      <div className="flex justify-center gap-2">
                        <Button onClick={addNewRule} className="gap-2"><Plus className="h-4 w-4" /> Add Rule</Button>
                        <Button variant="outline" onClick={() => setTemplateDialogOpen(true)} className="gap-2"><Zap className="h-4 w-4" /> Load Template</Button>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {state.rules.map((rule) => (
                      <RuleRow
                        key={rule.id}
                        rule={rule}
                        errors={validationErrors}
                        groups={groupNames}
                        hostGroups={hostGroupNames}
                        onUpdate={store.updateRule}
                        onRemove={store.removeRule}
                        onMove={store.moveRule}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Groups Tab */}
              <TabsContent value="groups" className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">User Groups</h2>
                    <p className="text-sm text-muted-foreground">Define named groups of users for use in rules</p>
                  </div>
                  <Button onClick={() => store.addGroup("new_group", [])} className="gap-2">
                    <Plus className="h-4 w-4" /> Add Group
                  </Button>
                </div>

                {state.groups.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium mb-2">No user groups defined</h3>
                      <p className="text-muted-foreground mb-4">Groups let you apply rules to multiple users at once.</p>
                      <Button onClick={() => store.addGroup("engineering", ["user1", "user2"])} className="gap-2">
                        <Plus className="h-4 w-4" /> Create Example Group
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {state.groups.map((group) => (
                      <Card key={group.id}>
                        <CardContent className="pt-6">
                          <div className="flex items-start gap-4">
                            <div className="flex-1 space-y-3">
                              <div>
                                <label className="text-xs text-muted-foreground mb-1 block">Group Name</label>
                                <Input
                                  value={group.name}
                                  onChange={(e) => store.updateGroup(group.id, { name: e.target.value.replace(/\s/g, "_") })}
                                  className="font-mono"
                                  placeholder="group_name"
                                />
                              </div>
                              <div>
                                <label className="text-xs text-muted-foreground mb-1 block">
                                  Members <span className="text-muted-foreground">(space-separated usernames)</span>
                                </label>
                                <Input
                                  value={group.members.join(" ")}
                                  onChange={(e) => store.updateGroup(group.id, { members: e.target.value.split(/\s+/).filter(Boolean) })}
                                  placeholder="user1 user2 user3"
                                  className="font-mono"
                                />
                              </div>
                              <div className="flex gap-1 flex-wrap">
                                {group.members.map((m, i) => (
                                  <Badge key={i} variant="secondary" className="text-xs">{m}</Badge>
                                ))}
                              </div>
                            </div>
                            <button onClick={() => store.removeGroup(group.id)} className="p-2 rounded hover:bg-accent text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Host Groups Tab */}
              <TabsContent value="hosts" className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">Host Groups</h2>
                    <p className="text-sm text-muted-foreground">Define named groups of machines/hostnames</p>
                  </div>
                  <Button onClick={() => store.addHostGroup("new_hosts", [])} className="gap-2">
                    <Plus className="h-4 w-4" /> Add Host Group
                  </Button>
                </div>

                {state.hostGroups.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <Monitor className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium mb-2">No host groups defined</h3>
                      <p className="text-muted-foreground mb-4">Host groups let you apply rules based on machine names.</p>
                      <Button onClick={() => store.addHostGroup("lab_pcs", ["LAB-PC01", "LAB-PC02"])} className="gap-2">
                        <Plus className="h-4 w-4" /> Create Example Host Group
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {state.hostGroups.map((group) => (
                      <Card key={group.id}>
                        <CardContent className="pt-6">
                          <div className="flex items-start gap-4">
                            <div className="flex-1 space-y-3">
                              <div>
                                <label className="text-xs text-muted-foreground mb-1 block">Host Group Name</label>
                                <Input
                                  value={group.name}
                                  onChange={(e) => store.updateHostGroup(group.id, { name: e.target.value.replace(/\s/g, "_") })}
                                  className="font-mono"
                                  placeholder="host_group_name"
                                />
                              </div>
                              <div>
                                <label className="text-xs text-muted-foreground mb-1 block">
                                  Members <span className="text-muted-foreground">(space-separated hostnames)</span>
                                </label>
                                <Input
                                  value={group.members.join(" ")}
                                  onChange={(e) => store.updateHostGroup(group.id, { members: e.target.value.split(/\s+/).filter(Boolean) })}
                                  placeholder="PC-001 PC-002 PC-003"
                                  className="font-mono"
                                />
                              </div>
                              <div className="flex gap-1 flex-wrap">
                                {group.members.map((m, i) => (
                                  <Badge key={i} variant="secondary" className="text-xs">{m}</Badge>
                                ))}
                              </div>
                            </div>
                            <button onClick={() => store.removeHostGroup(group.id)} className="p-2 rounded hover:bg-accent text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Features Reference Tab */}
              <TabsContent value="features" className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold">Feature Reference</h2>
                  <p className="text-sm text-muted-foreground mb-4">Complete list of SolidWorks SolidNetWork License feature codes</p>
                  <Input
                    placeholder="Search features by name, code, or category..."
                    value={featureSearch}
                    onChange={(e) => setFeatureSearch(e.target.value)}
                    className="max-w-md"
                  />
                </div>

                <div className="grid gap-2">
                  {(featureSearch ? filteredFeatures : SOLIDWORKS_FEATURES).map((f) => (
                    <div key={f.code} className="flex items-center gap-4 rounded-lg border px-4 py-3 hover:bg-accent/50 transition-colors">
                      <code className="font-mono text-sm text-primary min-w-[200px]">{f.code}</code>
                      <div className="flex-1">
                        <div className="font-medium text-sm">{f.name}</div>
                        <div className="text-xs text-muted-foreground">{f.description}</div>
                      </div>
                      <Badge variant="outline" className="text-[10px] shrink-0">{f.category}</Badge>
                    </div>
                  ))}
                  {filteredFeatures.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">No features match your search</div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Panel — Preview & Validation */}
          <div className="space-y-6">
            {/* Validation */}
            {validationErrors.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" /> Validation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="max-h-48">
                    <div className="space-y-2">
                      {validationErrors.map((e, i) => (
                        <div key={i} className={`flex items-start gap-2 text-xs ${e.severity === "error" ? "text-red-400" : "text-yellow-400"}`}>
                          {e.severity === "error" ? <AlertCircle className="h-3 w-3 mt-0.5 shrink-0" /> : <AlertTriangle className="h-3 w-3 mt-0.5 shrink-0" />}
                          <span>{e.message}</span>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}

            {/* Output Preview */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileText className="h-4 w-4" /> Output Preview
                  </CardTitle>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={handleCopy}>
                      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={handleDownload}>
                      <Download className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  <pre className="font-mono text-xs whitespace-pre-wrap text-muted-foreground bg-muted/30 rounded-md p-4">
                    {output}
                  </pre>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Rules</span><span className="font-medium">{state.rules.length}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Enabled</span><span className="font-medium">{state.rules.filter(r => r.enabled).length}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">User Groups</span><span className="font-medium">{state.groups.length}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Host Groups</span><span className="font-medium">{state.hostGroups.length}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Errors</span><span className={`font-medium ${errorCount > 0 ? "text-red-400" : "text-green-400"}`}>{errorCount}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Warnings</span><span className={`font-medium ${warningCount > 0 ? "text-yellow-400" : "text-green-400"}`}>{warningCount}</span></div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-12">
        <div className="max-w-7xl mx-auto px-8 py-4 text-center text-xs text-muted-foreground">
          SW License Builder — Visual builder for SolidWorks SolidNetWork License Manager options files. Not affiliated with Dassault Systèmes.
        </div>
      </footer>
    </div>
  );
}
