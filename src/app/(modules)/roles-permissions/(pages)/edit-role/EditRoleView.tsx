"use client";
import { CancelActionButton } from "@/app/(common)/(components)/(models)/buttons";
import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/(common)/(components)/(models)/card";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { Switch } from "@/app/(common)/(components)/(models)/switch";

import {
  Edit,
  Crown,
  Save,
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { toast } from "sonner";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/app/(common)/(components)/(models)/collapsible";
import { fetchRolePolicy, upsertRolePolicies } from "../../services/permissionsApi";
import { useSearchParams } from "next/navigation";
import { Checkbox } from "@/app/(common)/(components)/(models)/checkbox";
import { RoutePermissionGuard } from "@/app/permissions/RoutePermissionGuard";
import { hasEditAccess } from "@/shared/utils/permissionChecks";
import { actionEnums, hasActionPermission } from "@/app/utils/permissionUtils";
import Loader from "@/app/(common)/(components)/(models)/Loader";
import { getCurrentRoleId } from "@/app/(auth)/store/authStore";
import { SUPER_ADMIN_ROLE_ID } from "../../../users/constants";

// Only the Super Admin may give the right to change other users' passwords.
// Others can still remove it. The backend applies the same rule.
const canSelectAttr = (attr: any) =>
  attr.isSelected || attr.key !== "change_password" || getCurrentRoleId() === SUPER_ADMIN_ROLE_ID;


interface Role {
  id: string;
  name: string;
  description: string;
  type: "system" | "custom";
  userCount: number;
  permissions: Record<string, string[]>; // module/submodule -> permission types
  color: string;
}

function EditRolePage() {

  const searchParams = useSearchParams();
  const roleId = searchParams.get("roleId");

  const mode = searchParams.get("mode");

  const isViewMode = mode === "view";
  const isEditMode = mode === "edit";


  const [viewingRole, setViewingRole] = useState<Role | null>(null);
  const [isViewingFullPage, setIsViewingFullPage] = useState(false);
  const [isEditingViewRole, setIsEditingViewRole] = useState(false);
  const [tempEditingRole, setTempEditingRole] = useState<Role | null>(null);


  const [roleData, setRoleData] = useState<any>(null);
  const [isLoadingRole, setIsLoadingRole] = useState(Boolean(roleId));

  const [rolePolicyData, setRolePolicyData] = useState<any>(null);

  useEffect(() => {
    if (!roleId) return;

    // set mode
    if (mode === "edit") {
      setIsEditingViewRole(true);
    } else {
      setIsEditingViewRole(false);
    }

    const loadRolePolicy = async () => {
      setIsLoadingRole(true);
      try {
        const data = await fetchRolePolicy(Number(roleId));
        setRolePolicyData(data.modules);
        setRoleData(data?.role);
      } catch (error) {
        console.error("Failed to load role:", error);
      } finally {
        setIsLoadingRole(false);
      }
    };

    loadRolePolicy();
  }, [roleId, mode]);


  const [isSaving, setIsSaving] = useState(false);

const handleSavePolicies = async () => {
  try {
    // Validate role name
    const normalizedRoleName = roleData?.name
      ?.trim()
      .replace(/[^a-zA-Z0-9]/g, "");

    if (!normalizedRoleName) {
      toast.error("Please enter a valid role name");
      return;
    }

    setIsSaving(true);

    // Build attributes payload
    const attrsPayload: any[] = [];

    rolePolicyData.forEach((module: any) => {
      module.submodules?.forEach((sub: any) => {
        sub.attrs?.forEach((attr: any) => {
          if (attr.isSelected) {
            attrsPayload.push({
              moduleId: module.id,
              submoduleId: sub.id,
              attrKey: attr.key,
              attrValue: attr.value,
              attrType: attr.type,
              isRequired: attr.isRequired,
            });
          }
        });
      });
    });

    const payload = {
      roleId: Number(roleId),
      modules: rolePolicyData,
      attrs: attrsPayload,
      roleData: {
        ...roleData,
        name: roleData.name.trim(),
      },
    };


    await upsertRolePolicies(
      payload.roleId,
      payload.modules,
      payload.attrs,
      payload.roleData
    );

    toast.success("Role updated successfully");

    setIsEditingViewRole(false);

    const url = new URL(window.location.href);
    url.searchParams.set("mode", "view");
    window.history.replaceState({}, "", url.toString());

  } catch (error: any) {
    console.error("❌ Failed updating policies", error);

    const message =
      error?.response?.data?.message ||
      error?.response?.message ||
      error?.message ||
      "Failed to update role";

    toast.error(message);
  } finally {
    setIsSaving(false);
  }
};

  const [expandedModules, setExpandedModules] = useState<string[]>([]);



  const handleEditViewRole = () => {

    setIsEditingViewRole(true);
    const url = new URL(window.location.href);
    url.searchParams.set("mode", "edit");

    window.history.replaceState({}, "", url.toString());
  };




  const handleCancelEditRole = () => {
    setTempEditingRole(null);
    setIsEditingViewRole(false);

    const url = new URL(window.location.href);
    url.searchParams.set("mode", "view");

    window.history.replaceState({}, "", url.toString());
  };



  const isSuperAdmin = roleData?.id === 1

  function goBack() {
    window.location.href = `/roles-permissions/role-view`;

    setIsViewingFullPage(false);
    setViewingRole(null);
    setIsEditingViewRole(false);
    setTempEditingRole(null);
  }

  const applyModulePreset = (moduleId: number, type: string) => {
    const updated = rolePolicyData.map((m: any) => {
      if (m.id !== moduleId) return m;

      return {
        ...m,
        submodules: m.submodules.map((s: any) => ({
          ...s,
          actions: s.actions.map((a: any) => {
            if (type === "VIEW") return { ...a, isAllowed: a.code === "VIEW" };
            if (type === "MAKER") return { ...a, isAllowed: ["VIEW", "ADD", "EDIT"].includes(a.code) };
            if (type === "ALL") return { ...a, isAllowed: true };
            if (type === "NONE") return { ...a, isAllowed: false };
            return a;
          }),

          attrs:
            type === "VIEW" || type === "NONE"
              ? (s.attrs || []).map((at: any) => ({
                ...at,
                isSelected: false,
              }))
              : (s.attrs || []),
        })),
      };
    });

    setRolePolicyData(updated);
  };
  const getModulePreset = (moduleId: number): string | null => {
    const module = rolePolicyData?.find((m: any) => m.id === moduleId);
    if (!module) return null;

    const allActions = module.submodules?.flatMap((s: any) => s.actions || []) ?? [];
    if (allActions.length === 0) return null;

    const allAllowed = allActions.every((a: any) => a.isAllowed);
    const noneAllowed = allActions.every((a: any) => !a.isAllowed);
    const onlyView = allActions.every((a: any) =>
      a.code === "VIEW" ? a.isAllowed : !a.isAllowed
    );
    const isMaker = allActions.every((a: any) =>
      ["VIEW", "ADD", "EDIT"].includes(a.code) ? a.isAllowed : !a.isAllowed
    );

    if (noneAllowed) return "NONE";
    if (onlyView) return "VIEW";
    if (isMaker) return "MAKER";
    if (allAllowed) return "ALL";
    return null;
  };
  if (isLoadingRole) {
    return (
      <RoutePermissionGuard moduleName="Organization Setting" submoduleName="Roles & Permission">
        <Loader className="h-[60vh]" />
      </RoutePermissionGuard>
    );
  }

  return (

    <RoutePermissionGuard moduleName="Organization Setting" submoduleName="Roles & Permission">

      <div className="flex flex-col h-full bg-background text-foreground">


        <div className="flex flex-col h-fullbg-background text-foreground">
          <div className="flex-1 overflow-auto">
            <Card className="shadow-none">
              <CardHeader className="border-b border-border bg-background text-foreground sticky top-0 z-10">
                <div className="max-xl:flex-wrap max-xl:gap-2 flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          goBack()
                        }}
                        className="h-8 px-2"
                      >
                        <ChevronRight className="h-4 w-4 rotate-180" />
                        Back
                      </Button>
                      <CardTitle className="text-lg font-semibold">
                        Roles & Permission Details
                      </CardTitle>
                    </div>
                    <CardDescription className="text-sm text-sub mt-1">
                      View and manage role & permissions
                    </CardDescription>
                  </div>

                  {hasEditAccess("Organization Setting", "Roles & Permission")  && 
                  !isSuperAdmin && 
                  (
                    !isEditingViewRole ?  (
                      <Button
                        onClick={handleEditViewRole}
                        disabled={isSaving}
                        className="bg-primary text-primary-foreground hover:bg-primary/80"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                    ) : (
                      <div className="max-xl:flex-wrap flex items-center gap-2">
                        <CancelActionButton
                          variant="outline"
                          className="gap-2 bg-background hover:bg-muted"
                          onClick={handleCancelEditRole}
                          disabled={isSaving}
                        >
                          {null}
                          Cancel
                        </CancelActionButton>

                        <Button
                          onClick={handleSavePolicies}
                          disabled={isSaving}
                          className="bg-primary text-primary-foreground hover:bg-primary/80 flex items-center min-w-[110px]"
                        >
                          {isSaving ? (
                            <>
                              <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" strokeOpacity="0.25" />
                                <path d="M22 12a10 10 0 00-10-10" stroke="white" strokeWidth="3" />
                              </svg>
                              Updating...
                            </>
                          ) : (
                            <>
                              <Save className="h-4 w-4 mr-2" />
                              Update
                            </>
                          )}
                        </Button>
                      </div>
                    )
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-[21px] px-[21px] pb-[21px] pt-6">
                {/* Role Name */}
                <div className="space-y-[7px]">
                  <div className="flex items-center gap-1">
                    <Label className="text-sm font-medium">
                      Role Name
                    </Label>
                    <span className="text-sm font-medium text-[#fb2c36]">*</span>
                  </div>
                  <div className="relative">
                    <Input
                      value={roleData?.name}
                      disabled={!isEditingViewRole}
                      onChange={(e) => {
                        if (roleData) {
                          setRoleData({ ...roleData, name: e.target.value });
                        }
                      }}
                      className={`h-9 rounded-[5px] border border-[#d1d5dc] focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-sm text-[#1b243e] dark:text-gray-100 px-[10.5px] py-[3.5px] ${!isEditingViewRole ? "bg-[#f9fafb] dark:bg-gray-900/40 opacity-50" : "bg-background text-foreground"
                        }`}
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-[7px]">
                  <Label className="text-sm font-medium">
                    Description
                  </Label>
                  <textarea
                    value={roleData?.description}
                    disabled={!isEditingViewRole}
                    onChange={(e) => {
                      if (roleData) {
                        setRoleData({ ...roleData, description: e.target.value });
                      }
                    }}
                    className={`w-full h-[51px] rounded-[7px] border border-[#d1d5dc] outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 text-sm text-[#1b243e] dark:text-gray-100 px-[10.5px] py-[7px] resize-none ${!isEditingViewRole ? "bg-[#f9fafb] dark:bg-gray-900/40 opacity-50" : "bg-background text-foreground"
                      }`}
                  />
                </div>


                <div className="flex items-center space-x-6 mt-3">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={roleData?.isExternal}
                      disabled={!isEditingViewRole}
                      onCheckedChange={(newValue) =>
                        setRoleData({
                          ...roleData,
                          isExternal: newValue,
                        })
                      }
                    />
                    <span className="text-sm">Mark as External Role?</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Switch
                      checked={roleData?.is2FA}
                      disabled={!isEditingViewRole}
                      onCheckedChange={(newValue) =>
                        setRoleData({
                          ...roleData,
                          is2FA: newValue,
                        })
                      }
                    />
                    <span className="text-sm">Enable Two-Factor Authentication</span>
                  </div>
                </div>

                {/* System Role Info */}
                {roleData?.id === 1 && (
                  <div className="bg-background text-foreground border border-primary rounded-[5px] p-[15px]">
                    <div className="flex items-start gap-[10.5px]">
                      <Crown className="w-[16px] h-[16px] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-sm font-semibold">
                          Super Admin Role
                        </p>
                        <p className="text-xs text-sub">
                          This is a system-defined role with predefined permissions. Super Admins data cannot be modified.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Permissions by Module */}
                <div className="space-y-[14px]">
                  <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between">
                    <Label className="text-[14px] font-semibold">
                      Permissions
                    </Label>

                    <Button
                      variant="outline"
                      className="h-10"
                      onClick={() => {
                        if (expandedModules?.length === rolePolicyData?.length) {
                          setExpandedModules([]);
                        } else {
                          setExpandedModules(rolePolicyData?.map((m: any) => m.id));
                        }
                      }}
                    >
                      {expandedModules?.length === rolePolicyData?.length ? (
                        <ChevronsLeft />
                      ) : (
                        <ChevronsRight />
                      )}
                      {expandedModules?.length === rolePolicyData?.length
                        ? "Collapse All"
                        : "Expand All"}
                    </Button>
                  </div>

                  <div className="bg-background text-foreground rounded-[11px] border border-[#E5E7EB] overflow-hidden">
                    <div className="divide-y divide-[#E5E7EB]">

                      {rolePolicyData?.map((module: any) => {
                        const isExpanded = expandedModules.includes(module.id);

                        return (
                          <Collapsible
                            key={module.id}
                            open={isExpanded}
                            onOpenChange={(open) => {
                              setExpandedModules((prev: any) =>
                                open ? [...prev, module.id] : prev.filter((id: any) => id !== module.id)
                              );
                            }}
                          >
                            {/* MODULE HEADER */}
                            <div className="relative bg-background text-foreground hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors border-b border-[#E5E7EB]">
                              <div className="max-xl:flex-wrap max-xl:gap-2 max-md:pl-4 max-md:pr-14 px-6 py-4 pr-28 bg-background text-foreground flex items-start justify-between">

                                {/* LEFT : Module title */}
                                <div>
                                  <h3 className="text-[15px] font-semibold">
                                    {module.name}
                                  </h3>
                                  <p className="text-[12px] text-sub">
                                    Permission settings for {module.name}
                                  </p>
                                </div>

                                {/* RIGHT : Permission Buttons */}
                                {isEditingViewRole && isExpanded && (() => {
                                  const activePreset = getModulePreset(module.id);

                                  const presets = [
                                    {
                                      type: "VIEW",
                                      label: "View Only",
                                      default: "bg-slate-300 dark:bg-gray-600 text-white",
                                      active: "bg-primary text-white ring-2 ring-primary/60 ring-offset-1",
                                      hover: "hover:bg-slate-500",
                                    },
                                    {
                                      type: "MAKER",
                                      label: "Maker",
                                      default: "bg-slate-300 dark:bg-gray-600 text-white",
                                      active: "bg-amber-500 text-white ring-2 ring-amber-300 ring-offset-1",
                                      hover: "hover:bg-slate-500",
                                    },
                                    {
                                      type: "ALL",
                                      label: "All",
                                      default: "bg-slate-300 dark:bg-gray-600 text-white",
                                      active: "bg-green-600 text-white ring-2 ring-green-400 ring-offset-1",
                                      hover: "hover:bg-slate-500",
                                    },
                                    {
                                      type: "NONE",
                                      label: "None",
                                      default: "bg-slate-300 dark:bg-gray-600 text-white",
                                      active: "bg-red-600 text-white ring-2 ring-red-400 ring-offset-1",
                                      hover: "hover:bg-slate-500",
                                    },
                                  ];

                                  return (
                                    <div className="max-xl:flex-wrap flex gap-2 items-center">
                                      {presets.map(({ type, label, default: def, active, hover }) => {
                                        const isActive = activePreset === type;
                                        return (
                                          <button
                                            key={type}
                                            onClick={() => applyModulePreset(module.id, type)}
                                            className={`cursor-pointer px-3 py-[2px] text-[12px] rounded-[4px] transition-all ${isActive ? active : `${def} ${hover}`
                                              }`}
                                          >
                                            {label}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  );
                                })()}
                              </div>

                              <CollapsibleTrigger asChild>
                                <button className="absolute top-1/2 right-4 -translate-y-1/2 w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                                  {isExpanded ? (
                                    <ChevronDown className="w-4 h-4 text-white" />
                                  ) : (
                                    <ChevronRight className="w-4 h-4 text-white" />
                                  )}
                                </button>
                              </CollapsibleTrigger>
                            </div>

                            <CollapsibleContent>
                              <div className="bg-background text-foreground px-[21px] py-[21px] space-y-6">

                                {module.submodules?.map((sub: any) => {

                                  const hasActions = sub.actions?.length > 0;
                                  const allSelected = hasActions && sub.actions.every((a: any) => a.isAllowed);

                                  return (
                                    <div key={sub.id} className="space-y-[10px]">

                                      {/* SUBMODULE HEADER */}
                                      <div className="flex items-center gap-[14px]">
                                        <p className="text-[12px] font-medium text-[#9CA3AF] dark:text-gray-400 uppercase">
                                          {sub.name}
                                        </p>

                                        <div className="flex-1 h-px bg-[#E5E7EB] dark:bg-gray-700" />
                                        {sub.actions?.length > 1 && (

                                          <button
                                            className="flex items-center gap-[8px] text-[13px]"
                                            onClick={() => {
                                              const updated = rolePolicyData.map((m: any) =>
                                                m.id === module.id
                                                  ? {
                                                    ...m,
                                                    submodules: m.submodules.map((s: any) =>
                                                      s.id === sub.id
                                                        ? {
                                                          ...s,
                                                          actions: s.actions.map((a: any) => ({
                                                            ...a,
                                                            isAllowed: !allSelected,
                                                          })),
                                                          // Deselecting all removes VIEW too, so nothing in this
                                                          // submodule is visible: clear its special permissions.
                                                          attrs: allSelected
                                                            ? (s.attrs || []).map((at: any) => ({ ...at, isSelected: false }))
                                                            : (s.attrs || []),
                                                        }
                                                        : s
                                                    ),
                                                  }
                                                  : m
                                              );

                                              setRolePolicyData(updated);
                                            }}
                                          >
                                            <Checkbox
                                              checked={allSelected}
                                              disabled={!isEditingViewRole || !hasActions}
                                              className={`w-4 h-4 shrink-0 ${isEditingViewRole ? 'cursor-pointer' : 'cursor-not-allowed'
                                                }`}
                                            />
                                            Select all
                                          </button>)}
                                      </div>

                                      {/* ACTIONS */}
                                      <div className="flex items-center gap-[60px] flex-wrap">

                                        {(!sub.actions || sub.actions.length === 0) && (
                                          <span className="text-[13px] text-[#9CA3AF] dark:text-gray-400 italic">-</span>
                                        )}

                                        {sub.actions?.map((action: any) => {

                                          const labelMap: any = {
                                            ADD: "Add",
                                            VIEW: "View",
                                            EDIT: "Edit",
                                            DELETE: "Delete",
                                            IMPORT: "Import",
                                            EXPORT: "Export",
                                            ASSIGN: "Assign",
                                            TOGGLE: "Enable/Disable",
                                            PRINT: "Print"
                                          };

                                          return (
                                            <label
                                              key={action.id}
                                              className="flex items-center gap-[8px] cursor-pointer"
                                            >
                                              <Checkbox
                                                checked={action.isAllowed}
                                                disabled={!isEditingViewRole || isSaving || !hasActions}
                                                onCheckedChange={() => {
                                                  setRolePolicyData((prev: any) =>
                                                    prev.map((m: any) =>
                                                      m.id === module.id
                                                        ? {
                                                          ...m,
                                                          submodules: m.submodules.map((s: any) =>
                                                            s.id === sub.id
                                                              ? {
                                                                ...s,
                                                                actions: s.actions.map((a: any) => {
                                                                  if (a.id === action.id) {
                                                                    return { ...a, isAllowed: !a.isAllowed };
                                                                  }
                                                                  if (action.code !== "VIEW" && a.code === "VIEW" && !action.isAllowed) {
                                                                    return { ...a, isAllowed: true };
                                                                  }
                                                                  if (action.code === "VIEW" && action.isAllowed) {
                                                                    return { ...a, isAllowed: false };
                                                                  }
                                                                  return a;
                                                                }),
                                                                attrs: (action.code === "VIEW" && action.isAllowed)
                                                                  ? (s.attrs || []).map((at: any) => ({ ...at, isSelected: false }))
                                                                  : (s.attrs || []),
                                                              }
                                                              : s
                                                          ),
                                                        }
                                                        : m
                                                    )
                                                  );
                                                }}
                                                className={`w-4 h-4 shrink-0 ${isEditingViewRole ? "cursor-pointer" : "cursor-not-allowed"
                                                  }`}
                                              />

                                              <span className="text-[13px]">
                                                {labelMap[action.code] || action.code}
                                              </span>
                                            </label>
                                          );
                                        })}
                                      </div>

                                      {/* ================== ADVANCED PERMISSIONS ================== */}
                                      {sub.attrs && sub.attrs.length > 0 && (
                                        <div className="mt-6 space-y-3">

                                          {/* HEADER */}
                                          <div className="flex items-center gap-3">
                                            <p className="text-[12px] font-semibold text-sub uppercase tracking-[0.5px]">
                                              Advanced Permissions
                                            </p>
                                            <div className="flex-1 h-px bg-[#E5E7EB] dark:bg-gray-700" />
                                            {sub.actions?.length > 1 && (

                                              <button
                                                type="button"
                                                disabled={!isEditingViewRole}
                                                onClick={(e) => {
                                                  e.preventDefault();
                                                  e.stopPropagation();

                                                  const allSelected = sub.attrs.filter(canSelectAttr).every((a: any) => a.isSelected);

                                                  setRolePolicyData((prev: any) =>
                                                    prev.map((m: any) =>
                                                      m.id === module.id
                                                        ? {
                                                          ...m,
                                                          submodules: m.submodules.map((s: any) =>
                                                            s.id === sub.id
                                                              ? {
                                                                ...s,

                                                                // ✅ toggle attrs
                                                                attrs: (s.attrs || []).map((attr: any) => ({
                                                                  ...attr,
                                                                  isSelected: !allSelected && canSelectAttr(attr),
                                                                })),

                                                                // ✅ force VIEW true
                                                                actions: (s.actions || []).map((a: any) =>
                                                                  a.code === "VIEW"
                                                                    ? { ...a, isAllowed: true }
                                                                    : a
                                                                ),
                                                              }
                                                              : s
                                                          ),
                                                        }
                                                        : m
                                                    )
                                                  );
                                                }}
                                                className="flex items-center gap-[8px] text-[13px]"
                                              >
                                                <Checkbox
                                                  checked={sub.attrs.filter(canSelectAttr).every((a: any) => a.isSelected)}
                                                  disabled={!isEditingViewRole}
                                                />
                                                Select all
                                              </button>
                                            )}
                                          </div>

                                          {/* GRID */}
                                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                            {sub.attrs.map((attr: any) => (
                                              <div
                                                key={attr.key}
                                                className="border border-[#04A2FB]/30 bg-[#04A2FB]/5 rounded-lg p-3 hover:border-[#04A2FB] hover:bg-[#04A2FB]/10 transition-all"
                                              >
                                                <div
                                                  onClick={(e) => {
                                                    if (!isEditingViewRole || !canSelectAttr(attr)) return;

                                                    e.preventDefault();
                                                    e.stopPropagation();

                                                    setRolePolicyData((prev: any) =>
                                                      prev.map((m: any) =>
                                                        m.id === module.id
                                                          ? {
                                                            ...m,
                                                            submodules: m.submodules.map((s: any) =>
                                                              s.id === sub.id
                                                                ? {
                                                                  ...s,

                                                                  // ✅ toggle single attr
                                                                  attrs: (s.attrs || []).map((at: any) =>
                                                                    at.key === attr.key
                                                                      ? {
                                                                        ...at,
                                                                        isSelected: !at.isSelected,
                                                                      }
                                                                      : at
                                                                  ),

                                                                  // ✅ force VIEW true
                                                                  actions: (s.actions || []).map((a: any) =>
                                                                    a.code === "VIEW"
                                                                      ? { ...a, isAllowed: true }
                                                                      : a
                                                                  ),
                                                                }
                                                                : s
                                                            ),
                                                          }
                                                          : m
                                                      )
                                                    );
                                                  }}
                                                  className={`flex items-start gap-3 ${isEditingViewRole && canSelectAttr(attr) ? 'cursor-pointer' : 'cursor-not-allowed'
                                                    }`}
                                                >
                                                  <Checkbox
                                                    checked={!!attr.isSelected}
                                                    disabled={!isEditingViewRole || !canSelectAttr(attr)}
                                                  />

                                                  <div className="flex-1">
                                                    <p className="text-[13px] font-medium">
                                                      {attr.value}
                                                    </p>
                                                    <p className="text-[11px] text-sub mt-0.5">
                                                      {attr.description}
                                                    </p>
                                                  </div>
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}

                              </div>
                            </CollapsibleContent>
                          </Collapsible>
                        );
                      })}

                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

      </div>

    </RoutePermissionGuard >

  );
}

export default EditRolePage;
