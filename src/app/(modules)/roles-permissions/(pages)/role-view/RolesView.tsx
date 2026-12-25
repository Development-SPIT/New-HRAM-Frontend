"use client";
import { CancelActionButton, CreateActionButton } from "@/app/(common)/(components)/(models)/buttons";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/app/(common)/(components)/(models)/card";
import { useEffect, useState } from "react";

import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/app/(common)/(components)/(models)/dialog";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Label } from "@/app/(common)/(components)/(models)/label";
import Loader from "@/app/(common)/(components)/(models)/Loader";
import { Switch } from "@/app/(common)/(components)/(models)/switch";
import { RoutePermissionGuard } from "@/app/permissions/RoutePermissionGuard";
import {
  hasCreateAccess,
  hasDeleteAccess,
  hasEditAccess,
  hasViewAccess,
} from "@/shared/utils/permissionChecks";
import {
  Crown,
  Edit,
  Eye,
  Plus,
  Search,
  Shield,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteRole,
  fetchRoles,
  saveRole,
} from "@/services/rolesApi";
import {
  ActionBlockedDialog,
  ConfirmDeleteDialog,
} from "@/app/(common)/(components)/(models)/modals";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { isRoleInUse, ROLE_NAME_MAX_LENGTH, validateRoleName } from "../../utils";
import { RequiredMark } from "@/app/(common)/(components)/(models)/inputs";

interface Role {
  id: string;
  name: string;
  description: string;
  markAsExternalRole: boolean;
  enableTwoFactorAuth: boolean;
  role_type: "system" | "custom";
  userCount: number;
  permissionCount: number;
  permissions: string[];
  color: string;
}


function RolesPermissionsPage() {

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 700);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isCreateRoleOpen, setIsCreateRoleOpen] = useState(false);

  const [loading, setLoading] = useState(false);

  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [roledata, setRoleData] = useState<any>("");
  const [selectedPermissions, setSelectedPermissions] =
    useState();

  const [cantDeleteDialog, setCantDeleteDialog] = useState(false);
  const [DeleteDialog, setDeleteDialog] = useState(false);

  const [blockedItems, setBlockedItems] = useState(0);
  const [roleForDelete, setRoleForDelete] = useState<any>("");

 



  // load roles initially and on search
  const loadRoles = async (query: string = "") => {
    let isMounted = true; // prevent state update if unmounted
    setLoading(true);

    try {
      const rolesData: any = await fetchRoles(query);
      if (isMounted) {
        const roles: any[] = Array.isArray(rolesData.data) ? [...rolesData.data] : [];
        // Super Admin first, the rest A-Z (ignoring case)
        const rank = (r: any) => (r.role_name === "Super Admin" ? 0 : 1);
        roles.sort(
          (a, b) =>
            rank(a) - rank(b) ||
            String(a.role_name).localeCompare(String(b.role_name), undefined, {
              sensitivity: "base",
            }),
        );
        setRoleData(roles);
      }
    } catch (error) {
      if (isMounted) setRoleData([]);
    } finally {
      if (isMounted) setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  };

  useEffect(() => {
    loadRoles(debouncedSearch);
  }, [debouncedSearch]);


  const [newRole, setNewRole] = useState<any>({
    name: "",
    description: "",
    role_type: "custom",
    enableTwoFactorAuth: false,
    markAsExternalRole: false,
    permissions: [] as string[],
  });
  const roleNameLength = newRole.name.trim().length;
  const isRoleNameTooLong = roleNameLength > ROLE_NAME_MAX_LENGTH;


  const roleColors = [
    "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300",
    "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300",
    "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300",
    "bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300",
    "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300",
    "bg-pink-100 dark:bg-pink-900/30 text-pink-800 dark:text-pink-300",
  ];
  const roleColorMap: Record<number, string> = {};
  let colorIndex = 0;

  const getColorForRole = (id: number) => {
    if (!roleColorMap[id]) {
      // assign next available color
      roleColorMap[id] = roleColors[colorIndex % roleColors.length];
      colorIndex++;
    }
    return roleColorMap[id];
  };

  const handleCreateRole = async () => {
    const roleNameCheck = validateRoleName(newRole.name);
    if (roleNameCheck.error || !roleNameCheck.value) {
      toast.error(roleNameCheck.error || "Enter a valid role name");
      return;
    }

    setIsSaving(true);

    try {
      /* -------------------------------------------------
       ✅ TRANSFORM PERMISSIONS (FLAT — IDEAL FORMAT)
       ❌ NO `children`
    -------------------------------------------------- */
     

      const roleData: any = {
        roleName: roleNameCheck.value,
        roledescription: newRole.description,
        is_outside_organization: newRole.markAsExternalRole,
        is_compulsary: newRole.enableTwoFactorAuth,
        role_type: "custom",
      };

      // ✅ API Call
      const response = await saveRole(roleData);

      toast.success(response?.message || "Role added successfully!");

      setIsCreateRoleOpen(false);
      setNewRole({
        name: "",
        description: "",
        permissions: [],
        markAsExternalRole: false,
        enableTwoFactorAuth: false,
      });

      await loadRoles("");
    } catch (error: any) {
      setNewRole((prev: any) => ({ ...prev, name: "" }));
      toast.error(
        error?.response?.data?.message || "Error saving role. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditRole = (role: any) => {
    window.location.href = `/roles-permissions/edit-role?roleId=${role.role_id}&mode=edit`;
  };

  const handleViewRole = (role: any) => {
    window.location.href = `/roles-permissions/edit-role?roleId=${role.role_id}&mode=view`;
  };

  const handleDeleteRole = async (roleId: string) => {
    setIsDeleting(true);

    try {
      const response = await deleteRole(Number(roleId)); // ✅ get API message

      await loadRoles(""); // ✅ refresh list

      toast.success("Role Deleted Successfully", {
        duration: 4000,
      });
    } catch (error: any) {
      toast.error("Failed to delete role", {
        description: error.message || "Please try again later.",
        duration: 4000,
        style: {
          backgroundColor: "#FF4D4F",
          border: "1px solid #FF6B6D",
          color: "#FFFFFF",
        },
      });
    } finally {
      setIsDeleting(false);
    }
  };
const handleCloseCreateRole = () => {
  setIsCreateRoleOpen(false);

  setNewRole({
    name: "",
    description: "",
    permissions: [],
    markAsExternalRole: false,
    enableTwoFactorAuth: false,
  });
};
 
  return (
    <>
      <>
        <RoutePermissionGuard
          moduleName="Organization Setting"
          submoduleName="Roles & Permission"
        >
          <div>
            <div className="mb-8">
              <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-text-primary">
                    Roles & Permissions
                  </h2>
                  <p className="text-text-secondary">
                    Manage user roles and control access to system features
                  </p>
                </div>
                <div className="flex gap-3">
                  <Dialog
                    open={isCreateRoleOpen}
                    onOpenChange={(open) => {
                      if (open) {
                        setIsCreateRoleOpen(true);
                      } else {
                        handleCloseCreateRole();
                      }
                    }}
                  >
                    <DialogTrigger asChild>
                      {hasCreateAccess(
                        "Organization Setting",
                        "Roles & Permission"
                      ) && (
                        <CreateActionButton className="flex items-center gap-2">
                          <Plus className="h-4 w-4" />
                          Add Role
                        </CreateActionButton>
                      )}
                    </DialogTrigger>
                    <DialogContent className="max-w-xl">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Shield className="h-5 w-5 text-primary" />
                          Create New Role
                        </DialogTitle>
                        <DialogDescription className="text-sub">
                          Define a new role and assign permissions for system
                          access.
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4 py-2">
                        <div className="space-y-2">
                          <Label
                            htmlFor="roleName"
                            className="text-sm font-medium"
                          >
                            Role Name <RequiredMark />
                          </Label>
                          <Input
                            id="roleName"
                            value={newRole.name}
                            maxLength={ROLE_NAME_MAX_LENGTH}
                            aria-invalid={isRoleNameTooLong}
                            aria-describedby="roleName-limit"
                            onChange={(e) =>
                              setNewRole({
                                ...newRole,
                                name: e.target.value.replace(/[0-9]/g, ""),
                              })
                            }
                            placeholder="Enter role name"
                            className={`w-full min-w-0 border border-border  focus:border-primary/50 focus:ring-1 focus:ring-primary/50 ${
                              isRoleNameTooLong ? "border-destructive" : ""
                            }`}
                          />
                          <div
                            id="roleName-limit"
                            className="max-xl:flex-wrap flex min-w-0 items-start justify-between gap-2 text-xs"
                          >
                            {isRoleNameTooLong ? (
                              <p className="min-w-0 text-destructive" role="alert">
                                Role name can be at most {ROLE_NAME_MAX_LENGTH} characters.
                              </p>
                            ) : (
                              <p className="text-muted-foreground">
                                Maximum {ROLE_NAME_MAX_LENGTH} characters.
                              </p>
                            )}
                            <span
                              className={`shrink-0 ${
                                isRoleNameTooLong
                                  ? "text-destructive"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {roleNameLength}/{ROLE_NAME_MAX_LENGTH}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label
                            htmlFor="roleDescription"
                            className="text-sm font-medium"
                          >
                            Description
                          </Label>
                          <Input
                            id="roleDescription"
                            value={newRole.description}
                            onChange={(e) =>
                              setNewRole({
                                ...newRole,
                                description: e.target.value,
                              })
                            }
                            placeholder="Enter role description"
                            className="border border-border focus:border-primary/50 focus:ring-1 focus:ring-primary/50"
                          />
                        </div>

                        <div className="flex items-center space-x-6 mt-3">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={newRole.markAsExternalRole}
                              onCheckedChange={(newValue) =>
                                setNewRole({
                                  ...newRole,
                                  markAsExternalRole: newValue,
                                })
                              }
                            />
                            <span className="text-sm">
                              Mark as External Role?
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <Switch
                              checked={newRole.enableTwoFactorAuth}
                              onCheckedChange={(newValue) =>
                                setNewRole({
                                  ...newRole,
                                  enableTwoFactorAuth: newValue,
                                })
                              }
                            />
                            <span className="text-sm">
                              Enable Two-Factor Authentication
                            </span>
                          </div>
                        </div>
                      </div>

                      <DialogFooter>
                        <CancelActionButton
                          variant="outline"
                          onClick={handleCloseCreateRole}
                          disabled={isSaving}
                          className="gap-2 bg-background hover:bg-muted"
                        >
                          {null}
                          Cancel
                        </CancelActionButton>

                        <CreateActionButton onClick={handleCreateRole} disabled={isSaving}>
                          {isSaving ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                              Creating Role...
                            </>
                          ) : (
                            <>
                              <Plus className="h-4 w-4 mr-2" />
                              Create Role
                            </>
                          )}
                        </CreateActionButton>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </div>

            {/* Main Content */}

            {/* Roles Tab */}

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search roles..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="max-sm:min-w-0 pl-10 min-w-[350px] w-full max-w-[500px] border border-border"
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <>
                    <Loader className="h-[60vh]" />
                  </>
                ) : (
                  <>
                    <div className="grid gap-4">
                      {Array.isArray(roledata) && roledata.length > 0 ? (
                        roledata.map((role) => (
                          <Card
                            key={role.role_id}
                            className="border-l-4 border-l-blue-500"
                          >
                            <CardContent className="p-6">
                              <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 mb-2">
                                    <h3 className="font-semibold text-lg">
                                      {role.role_name}
                                    </h3>
                                    <Badge
                                      className={getColorForRole(role.role_id)}
                                    >
                                      {role.role_type === "system"
                                        ? "System"
                                        : "Custom"}
                                    </Badge>
                                    {role.role_name === "Super Admin" && (
                                      <Crown className="h-4 w-4 text-yellow-500" />
                                    )}
                                  </div>
                                  <p className="text-main mb-3">
                                    {role.role_description}
                                  </p>
                                  <div className="flex items-center gap-4 text-sm text-sub">
                                    <span className="flex items-center gap-1">
                                      <Users className="h-4 w-4" />
                                      {role.userCount} users
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <Shield className="h-4 w-4" />
                                      {role.permissionCount} permissions
                                    </span>
                                  </div>
                                </div>
                                <div className="max-xl:flex-wrap flex items-center gap-2">
                                  {hasViewAccess(
                                    "Organization Setting",
                                    "Roles & Permission"
                                  ) && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleViewRole(role)}
                                      className="flex items-center gap-2"
                                    >
                                      <Eye className="h-4 w-4" />
                                      View
                                    </Button>
                                  )}
                                  {role.role_name !== "Super Admin" && (
                                    <>
                                      {hasEditAccess(
                                        "Organization Setting",
                                        "Roles & Permission"
                                      ) && (
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => handleEditRole(role)}
                                          className="flex items-center gap-2"
                                        >
                                          <Edit className="h-4 w-4" />
                                          Edit
                                        </Button>
                                      )}

                                      {role.role_type !== "system" &&
                                        hasDeleteAccess(
                                          "Organization Setting",
                                          "Roles & Permission"
                                        ) && (
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            className="flex items-center gap-2 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-400"
                                            onClick={() => {
                                              setRoleForDelete(role);
                                              if (isRoleInUse(role)) {
                                                setCantDeleteDialog(true); // open warning dialog
                                                setBlockedItems(1);
                                              } else {
                                                setDeleteDialog(true);
                                              }
                                            }}
                                          >
                                            <Trash2 className="h-4 w-4" />
                                            Delete
                                          </Button>
                                        )}
                                    </>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      ) : (
                        <div className="flex items-center justify-center py-4 text-gray-500 dark:text-gray-400">
                          No roles available
                        </div>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </RoutePermissionGuard>
      </>

      <ActionBlockedDialog
        open={cantDeleteDialog}
        setOpen={setCantDeleteDialog}
        itemName="Role"
        description="This role cannot be deleted because it has Assigned users."
        instructions={[
          "Please change role of all users under this role.",
          "Or remove all users.",
          "Only then deletion will be allowed.",
        ]}
        confirmText="Okay"
      />

      {/* delete dialog  */}

      <ConfirmDeleteDialog
        open={DeleteDialog}
        setOpen={setDeleteDialog}
        itemName="Role"
        selectedCount={1}
        selectedItem={roleForDelete}
        itemLabel="role_name"
        loading={isDeleting}
        warningLines={[
          `This action cannot be undone and will affect ${roleForDelete.userCount} users.`,
          `Permissions: ${roleForDelete.permissionCount} permissions`,
        ]}
        onConfirm={() => handleDeleteRole(roleForDelete.role_id)}
      />
    </>
  );
}

export default RolesPermissionsPage;
