"use client";
import { ClearFiltersButton } from "@/app/(common)/(components)/(models)/buttons";
import { handleLogoutAllByUserId } from "@/app/(auth)/api/signIn";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/app/(common)/(components)/(models)/avatar";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { Card, CardContent } from "@/app/(common)/(components)/(models)/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/(common)/(components)/(models)/dropdown-menu";
import { SmartPagination } from "@/app/(common)/(components)/(models)/pagination";
import { RestrictedButton } from "@/app/(common)/(components)/(models)/RestrictedButton";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { useServerSideSelection } from "@/app/(common)/hooks/useServerSideSelection";
import {
  useSmartPagination,
  type LoadArgs,
  type ServerMeta,
} from "@/shared/hooks/useSmartPagination";
import { useFormatters } from "@/app/(common)/org-settings/OrgSettingsContext";
import { DataTableColumn, ReusableTable, SelectionBar } from "@/app/(common)/(components)/(models)/tables";
import { buildListViewDto } from "@/shared/utils/payloadForDto";
import { RoutePermissionGuard } from "@/app/permissions/RoutePermissionGuard";
import {
  hasCreateAccess,
  hasDeleteAccess,
  hasEditAccess,
  hasExportAccess,
  hasImportAccess,
  hasSpecialAccess,
  hasToggleAccess,
  hasViewAccess,
} from "@/shared/utils/permissionChecks";
import {
  Ban,
  CheckCircle,
  Download,
  Edit,
  Eye,
  Key,
  KeyRound,
  LogOut,
  MoreVertical,
  RotateCcw,
  Shield,
  Trash2,
  Upload,
  UserPlus,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { SearchInput } from "@/app/(common)/(components)/(models)/inputs";
import { useCount } from "@/app/(modules)/contexts/CountContext";
import { ShadCNSelect } from "@/app/(common)/(components)/(models)/dropdowns";
import {
  departmentOption,
  fetchDepartmentsDropdown,
} from "@/services/departmentApi";
import {
  designationOptions,
  fetchDesignationsDropdown,
} from "@/services/designationApi";
import {
  branchDropdownOptions,
  BranchOption,
  organizationBranches,
} from "@/services/branchApi";
import {
  fetchRolesforDropdown,
  roleOptions,
} from "@/services/rolesApi";
import {
  ActionBlockedDialog,
  ConfirmDeactivateDialog,
  ConfirmDeleteDialog,
} from "@/app/(common)/(components)/(models)/modals";
import ReusableImportModel from "@/app/(common)/(components)/(models)/import";
import UserAddEditView from "./components/AddEditViewUsers";
import ResetPasswordDialog from "./components/ResetPasswordDialog";
import AdminChangePasswordDialog from "./components/AdminChangePasswordDialog";
import {
  activateUsers,
  adminDirectChangeUserPassword,
  deactivateUsers,
  deleteUsers,
  generateUserUploadTemplate,
  getAllUsers2,
  reinviteUser,
  userPasswordReset,
  usersExport,
} from "@/services/userApi";
import {
  displayOrDash,
  importNameError,
  isSuperAdminUser,
  isUserInUse,
  isUserSelectable,
  userRowKey,
  validateImportPassword,
} from "./utils";
import { STATUS_BADGE, SUPER_ADMIN_ROLE_ID } from "./constants";
import { getCurrentRoleId } from "@/app/(auth)/store/authStore";


const UserPage = () => {
  const { decrement } = useCount();
 

  // Dialog
  const [dialog, setDialog] = useState(false);
  const [view, setView] = useState(false);
  const [userId, setUserId] = useState<string | number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // DIALOGS
  const [resetPasswordDialog, setResetPasswordDialog] = useState(false);
  const [adminChangePasswordDialog, setAdminChangePasswordDialog] = useState(false);
  const [selectedUserForDirectPassword, setSelectedUserForDirectPassword] = useState<any | null>(null);
  const [temporaryPasswordDialog, setTemporaryPasswordDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedUsersToDelete, setSelectedUsersToDelete] = useState<any[]>([]);
  const [selectedUsersToDisable, setSelectedUsersToDisable] = useState<any>(
    [],
  );

  const [selectedUsersForReset, setSelectedUsersForReset] = useState<any[]>([]);
  const [selectedUsersIds, setSelectedUsersIds] = useState<number[]>([]);
  const [importDialog, setImportDialog] = useState(false);
  const [importMode, setImportMode] = useState<"invite" | "create">("invite");
  const [showDisableUserDialog, setShowDisableUserDialog] = useState(false);
  const [userSetToDisable, setUserSetToDisable] = useState<Set<number> | null>(
    null,
  );

  const [restrictionRefreshKey, setRestrictionRefreshKey] = useState(0);
  const [showDisableDialog, setShowDisableDialog] = useState(false);
  const [cantDeleteDialog, setCantDeleteDialog] = useState(false);

  const { formatDate, formatTime, formatDateTime, formatCurrency, settings } =
    useFormatters();

  // ======================
  // PAGINATION — unified keyset (useSmartPagination owns cursor/page state)
  // ======================
  const [searchTerm, setSearchTerm] = useState("");

  const debouncedSearch = useDebounce(searchTerm, 700);

  // COMPONENT RELATED STATES
  const [list, setList] = useState<any[]>([]);

  // ======================
  // ReusableTable column layout states
  // ======================
  const [columnOrder, setColumnOrder] = useState<string[]>([
    "user_name",
    "emp_id",
    "users_business_email",
    "phone_number",
    "branch",
    "role",
    "department",
    "status",
    "last_login",
  ]);

  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({
    user_name: 200,
    emp_id: 120,
    users_business_email: 200,
    phone_number: 130,
    branch: 130,
    role: 130,
    department: 130,
    status: 120,
    last_login: 160,
  });

  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>({
    user_name: true,
    emp_id: true,
    users_business_email: true,
    phone_number: true,
    branch: true,
    role: true,
    department: true,
    status: true,
    last_login: true,
  });

  // SEARCH AND SORTING
  const [sortField, setSortField] = useState("created_at");
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("DESC");

  // filters
  const [filterStatus, setFilterStatus] = useState<string[]>(["All"]);
  const [filterRoles, setFilterRoles] = useState(["All"]);
  const [filterDepartments, setFilterDepartments] = useState(["All"]);
  const [filterBranches, setFilterBranches] = useState(["All"]);
  const [filters, setFilters] = useState({});

  const statusOptions = [
    { value: "Active", label: "Active" },
    { value: "Inactive", label: "Inactive" },
  ];

  // ======================
  // HANDLE SORT (page reset handled by the effect below)
  // ======================

  const isFilterActive = () =>
    !filterStatus.includes("All") ||
    !filterBranches.includes("All") ||
    !filterRoles.includes("All") ||
    !filterDepartments.includes("All") ||
    Boolean(searchTerm.trim());

  // ======================
  // UNIFIED KEYSET PAGINATION (SmartPagination + useSmartPagination)
  // ======================
  const loader = useCallback(
    async (args: LoadArgs): Promise<ServerMeta> => {
      setIsLoading(true);
      try {
        const dynamicFilters: Record<string, any> = {};

        if (
          Array.isArray(filterStatus) &&
          filterStatus.length > 0 &&
          !filterStatus.includes("All")
        ) {
          dynamicFilters.status = filterStatus
            .map((s: string) => {
              if (s === "Active" || s === "1") return "1";
              if (s === "Inactive" || s === "2") return "2";
              return null;
            })
            .filter(Boolean);
        }

        if (filterRoles?.length > 0 && !filterRoles.includes("All")) {
          dynamicFilters.role_id = filterRoles.map(String);
        }

        if (
          filterDepartments?.length > 0 &&
          !filterDepartments.includes("All")
        ) {
          dynamicFilters.department_id = filterDepartments.map(String);
        }

        if (filterBranches?.length > 0 && !filterBranches.includes("All")) {
          dynamicFilters.branch_id = filterBranches.map(String);
        }

        const dto = buildListViewDto({
          dynamicFilters,
          searchQuery: debouncedSearch.trim(),
          sortField,
          sortDirection: sortOrder?.toLowerCase() as "asc" | "desc",
          pageLimit: args.limit,
          cursor: args.cursor ?? null,
          direction: args.direction,
          page: args.page,
          jumpToLast: args.jumpToLast,
          knownTotal: args.knownTotal,
        });

        const result = await getAllUsers2(dto);
        setList(result.list || []);
        return result.meta as ServerMeta;
      } catch (err) {
        console.error("Error loading users", err);
        toast.error("Failed to load users");
        return {
          total: 0,
          totalPages: 1,
          currentPage: 1,
          limit: args.limit,
          count: 0,
          hasNextPage: false,
          hasPrevPage: false,
          startCursor: null,
          endCursor: null,
          nextCursor: null,
          prevCursor: null,
        };
      } finally {
        setIsLoading(false);
      }
    },
    [
      filterStatus,
      filterBranches,
      filterDepartments,
      filterRoles,
      debouncedSearch,
      sortField,
      sortOrder,
    ],
  );

  const pg = useSmartPagination(loader, 10);

  const pageLimit = pg.limit;
  const pageNumber = pg.page;
  const startRow = pg.rangeStart;
  const endRow = pg.rangeEnd;
  const total = pg.meta.total ?? 0;
  const totalPages = pg.meta.totalPages ?? 1;
  const hasNextPage = pg.meta.hasNextPage;
  const hasPrevPage = pg.meta.hasPrevPage;

  const handleFirstPage = pg.onFirst;
  const handleNextPage = pg.onNext;
  const handlePrevPage = pg.onPrev;
  const handleLastPage = pg.onLast;
  const handleJumpPage = pg.onJump;
  const handleLimitChange = pg.onLimitChange;

  const actionScopeDto = useMemo(() => {
    const dynamicFilters: Record<string, any> = {};

    if (
      Array.isArray(filterStatus) &&
      filterStatus.length > 0 &&
      !filterStatus.includes("All")
    ) {
      dynamicFilters.status = filterStatus
        .map((s: string) => {
          if (s === "Active" || s === "1") return "1";
          if (s === "Inactive" || s === "2") return "2";
          return null;
        })
        .filter(Boolean);
    }

    if (filterRoles?.length > 0 && !filterRoles.includes("All")) {
      dynamicFilters.role_id = filterRoles.map(String);
    }

    if (
      filterDepartments?.length > 0 &&
      !filterDepartments.includes("All")
    ) {
      dynamicFilters.department_id = filterDepartments.map(String);
    }

    if (filterBranches?.length > 0 && !filterBranches.includes("All")) {
      dynamicFilters.branch_id = filterBranches.map(String);
    }

    return buildListViewDto({
      dynamicFilters,
      searchQuery: debouncedSearch.trim(),
      sortField,
      sortDirection: sortOrder?.toLowerCase() as "asc" | "desc",
      pageLimit: pg.limit,
      visibleColumnsMap: visibleColumns,
    });
  }, [
    filterStatus,
    filterRoles,
    filterDepartments,
    filterBranches,
    debouncedSearch,
    sortField,
    sortOrder,
    pg.limit,
    visibleColumns,
  ]);

  const sel = useServerSideSelection<any, number>({
    rows: list,
    rowKey: userRowKey,
    total,
    listDto: actionScopeDto,
    isRowSelectable: isUserSelectable,
  });

  const isSelectAll = sel.isSelectAll;
  const excludeListItem = sel.excludedSet;

  const selectedRowsOnPage = useMemo(
    () => list.filter((r: any) => sel.isRowSelected(r.user_id)),
    [list, sel]
  );

  const selectedListItem = useMemo(
    () => new Set<number>(selectedRowsOnPage.map((r: any) => r.user_id)),
    [selectedRowsOnPage]
  );

  const selectedItemData = useMemo(() => {
    if (sel.count === 1 && selectedRowsOnPage.length === 1) {
      return selectedRowsOnPage[0];
    }
    return null;
  }, [sel.count, selectedRowsOnPage]);

  const loadUsers2 = async () => {
    await pg.reload();
  };
  const refreshList = async () => {
    await pg.reload();
  };

  const clearAllFilters = () => {
    setFilterStatus(["All"]);
    setFilterBranches(["All"]);
    setFilterRoles(["All"]);
    setFilterDepartments(["All"]);
    setSearchTerm("");
    setSortField("first_name");
    setSortOrder("ASC");
    sel.clear();
  };

  // Reload from page 1 whenever filters / search / sort change.
  useEffect(() => {
    pg.onFirst();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filterStatus,
    filterBranches,
    filterDepartments,
    filterRoles,
    debouncedSearch,
    sortField,
    sortOrder,
  ]);

  const [branchOptions, setBranchOptions] = useState<BranchOption[]>([]);

  // All dropdown loads
  useEffect(() => {
    const loadAllDropdowns = async () => {
      fetchDepartmentsDropdown();
      fetchDesignationsDropdown();
      fetchRolesforDropdown();

      try {
        const branches = await branchDropdownOptions();

        if (branches && Array.isArray(branches)) {
          setBranchOptions(branches);
        }
      } catch (err) {
        console.error("Error loading dropdown options:", err);
      }
    };

    loadAllDropdowns();
  }, [dialog]);

  // Add User
  const handleAdd = () => {
    setUserId(null);
    setView(false);
    setDialog(true);
  };

  // View User
  const handleView = async (user_id: any) => {
    setUserId(user_id);
    setView(true);
    setDialog(true);
  };

  // Edit User
  const handleEdit = async (user_id: any) => {
    setUserId(user_id);
    setView(false);
    setDialog(true);
  };

  // Calculate blocked items (users in use that can't be deleted/deactivated)
  const blockedItems = useMemo(
    () => list.filter((obj) => sel.isRowSelected(obj.user_id) && isUserInUse(obj)).length,
    [list, sel]
  );

  // Pre-check for the deactivate dialog. Mirrors the rules in handleDeactivate.
  const disableTargetUsers = useMemo(() => {
    if (userSetToDisable && userSetToDisable.size > 0) {
      return list.filter((u) => userSetToDisable.has(u.user_id));
    }
    return list.filter((u) => sel.isRowSelected(u.user_id));
  }, [list, sel, userSetToDisable]);

  const disableRestrictions = useMemo(() => {
    const reasons = disableTargetUsers.flatMap((u: any) => {
      const name =
        [u.first_name, u.last_name].filter(Boolean).join(" ") ||
        u.email ||
        `User #${u.user_id}`;
      if (isSuperAdminUser(u)) return [`${name}: Super Admin cannot be deactivated`];
      if (isUserInUse(u)) return [`${name}: is in use by other records`];
      return [];
    });
    const allBlocked = disableTargetUsers.length > 0 && reasons.length === disableTargetUsers.length;
    return { reasons, allBlocked };
  }, [disableTargetUsers]);

  // Handle Activate Users
  const handleActivate = async (selectedListItemSet?: Set<number>) => {
    const hasExplicit = selectedListItemSet && selectedListItemSet.size > 0;
    if (!hasExplicit && sel.includedSet.size === 0 && !sel.isSelectAll) {
      console.warn("No users selected for activation.");
      return;
    }

    const payload =
      !hasExplicit && sel.isSelectAll
        ? { ...actionScopeDto, ...sel.toPayload() }
        : Array.from(hasExplicit ? selectedListItemSet! : sel.includedSet);

    try {
      const result = await activateUsers(payload);

      toast.success(result.message || "User activated successfully");

      await loadUsers2?.();
      setDeleteDialog(false);
      setSelectedUsersToDelete([]);
      setSelectedUsersIds([]);
      sel.clear();
    } catch (error: any) {
      console.error("Error activating users:", error);
      toast.error(error.message || "Failed to activate users");
    }
  };

  const handleDisableUser = async () => {
    try {
      setActionLoading(true);

      if (userSetToDisable) {
        await handleDeactivate(userSetToDisable);
      }

      setShowDisableUserDialog(false);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeactivate = async (selectedListItemSet?: Set<number>) => {
    const hasExplicit = selectedListItemSet && selectedListItemSet.size > 0;
    if (!hasExplicit && sel.includedSet.size === 0 && !sel.isSelectAll) {
      console.warn("No users selected for Deactivated.");
      return;
    }

    const useBulkPayload = !hasExplicit && sel.isSelectAll;
    const allSelectedIds = useBulkPayload
      ? []
      : Array.from(hasExplicit ? selectedListItemSet! : sel.includedSet);

    // Check visible items in list for Super Admin / in-use restrictions
    const superAdmins: any[] = [];
    const assignedUsers: any[] = [];
    const blockedIds = new Set<number>();

    list.forEach((u) => {
      const isTarget = useBulkPayload
        ? sel.isRowSelected(u.user_id)
        : allSelectedIds.includes(u.user_id);
      if (isTarget) {
        if (isSuperAdminUser(u)) {
          superAdmins.push(u);
          blockedIds.add(u.user_id);
        } else if (isUserInUse(u)) {
          assignedUsers.push(u);
          blockedIds.add(u.user_id);
        }
      }
    });

    const validUserIds = allSelectedIds.filter((id) => !blockedIds.has(id));

    if (!useBulkPayload && validUserIds.length === 0) {
      if (superAdmins.length > 0 && assignedUsers.length === 0) {
        toast.error("Super Admin cannot be marked as inactive");
        return;
      }

      if (assignedUsers.length > 0 && superAdmins.length === 0) {
        toast.error("Users that are in use cannot be marked as inactive");
        return;
      }

      if (superAdmins.length > 0 && assignedUsers.length > 0) {
        toast.error(
          "Some selected users cannot be marked as inactive due to role or usage restrictions",
        );
        return;
      }
    }

    const payload = useBulkPayload
      ? { ...actionScopeDto, ...sel.toPayload() }
      : validUserIds;

    try {
      setActionLoading(true);

      const result = await deactivateUsers(payload);

      toast.success(result.message || "User deactivated successfully");

      await loadUsers2?.();

      setDeleteDialog(false);
      setSelectedUsersToDelete([]);
      setSelectedUsersIds([]);
      sel.clear();
    } catch (error: any) {
      console.error("Error Deactivated users:", error);
      toast.error(error.message || "Failed to deactivate users");
    } finally {
      setActionLoading(false);
    }
  };

  // Delete Users
  const handleDelete = (selectedListItemSet: Set<number> | number) => {
    const isBulkAll =
      selectedListItemSet instanceof Set &&
      selectedListItemSet.size === 0 &&
      sel.isSelectAll;

    if (isBulkAll) {
      setSelectedUsersToDelete([]);
      setSelectedUsersIds([]);
      setDeleteDialog(true);
      return;
    }

    let targetSet: Set<number>;

    if (selectedListItemSet instanceof Set) {
      targetSet = selectedListItemSet.size > 0
        ? selectedListItemSet
        : sel.includedSet;
    } else {
      targetSet = new Set([selectedListItemSet]);
    }

    const allSelectedIds = Array.from(targetSet);

    if (allSelectedIds.length === 0) {
      return;
    }

    const superAdmins: any[] = [];
    const assignedUsers: any[] = [];
    const blockedIds = new Set<number>();
    const validUsers: any[] = [];

    list.forEach((u) => {
      if (targetSet.has(u.user_id)) {
        if (isSuperAdminUser(u)) {
          superAdmins.push(u);
          blockedIds.add(u.user_id);
        } else if (isUserInUse(u)) {
          assignedUsers.push(u);
          blockedIds.add(u.user_id);
        } else {
          validUsers.push(u);
        }
      }
    });

    const validIds = allSelectedIds.filter((id) => !blockedIds.has(id));

    if (validIds.length === 0) {
      if (superAdmins.length > 0 && assignedUsers.length === 0) {
        toast.error("Super Admin cannot be deleted");
        return;
      }

      if (assignedUsers.length > 0 && superAdmins.length === 0) {
        toast.error("Users that are in use cannot be deleted");
        return;
      }

      if (superAdmins.length > 0 && assignedUsers.length > 0) {
        toast.error(
          "Some selected users cannot be deleted due to role or usage restrictions",
        );
        return;
      }
    }

    setSelectedUsersToDelete(validUsers);
    setSelectedUsersIds(validIds);
    setDeleteDialog(true);
  };

  const handleDeleteConfirm = async () => {
    const useBulkPayload = sel.isSelectAll && selectedUsersIds.length === 0;
    if (!useBulkPayload && selectedUsersIds.length === 0) return;

    try {
      setActionLoading(true);

      const deletedData = await deleteUsers(
        useBulkPayload
          ? { ...actionScopeDto, ...sel.toPayload() }
          : selectedUsersIds
      );

      toast.success(deletedData.message || "User/s Deleted Successfully");

      setDeleteDialog(false);
      setSelectedUsersToDelete([]);
      setSelectedUsersIds([]);
      sel.clear();

      await refreshList();
    } catch (error) {
      console.error("Delete failed", error);
      toast.error("Failed to delete users. Please try again.");
    } finally {
      setActionLoading(false);
    }
  };

  // Export
  const handleExport = (selectedListItemSet?: Set<number>) => {
    const payload = sel.toPayload();
    const dynamicFilters: Record<string, any> = {};

    if (filterStatus?.length && !filterStatus.includes("All")) {
      dynamicFilters.status = filterStatus
        .map((s: string) =>
          s === "Active" || s === "1"
            ? "1"
            : s === "Inactive" || s === "2"
              ? "2"
              : null,
        )
        .filter(Boolean);
    }

    if (filterRoles?.length && !filterRoles.includes("All")) {
      dynamicFilters.role_id = filterRoles.map(String);
    }

    if (filterDepartments?.length && !filterDepartments.includes("All")) {
      dynamicFilters.department_id = filterDepartments.map(String);
    }

    if (filterBranches?.length && !filterBranches.includes("All")) {
      dynamicFilters.branch_id = filterBranches.map(String);
    }

    const dto = buildListViewDto({
      dynamicFilters,
      searchQuery: debouncedSearch.trim(),
      sortField,
      sortDirection: sortOrder?.toLowerCase() as "asc" | "desc",
      currentPage: 1,
      pageLimit: 0,
      visibleColumnsMap: visibleColumns,
    }) as any;

    dto.isSelectAll = payload.isSelectAll;
    dto.excludeIds = payload.excludeIds || [];

    if (!payload.isSelectAll) {
      dto.selectedIds = Array.from(sel.includedSet);
    }

    usersExport(dto);
  };

  const USER_CREATE_HEADERS = [
    "First Name",
    "Middle Name",
    "Last Name",
    "Email Address",
    "Phone Number",
    "Employee ID",
    "Branch",
    "Department",
    "Designation",
    "Role",
    "Is User Department Head (yes/no)",
    "Password",
    "Force Password Change on First Login (yes/no)",
  ];

  const USER_INVITE_HEADERS = [
    "First Name",
    "Middle Name",
    "Last Name",
    "Email Address",
    "Phone Number",
    "Employee ID",
    "Branch",
    "Department",
    "Designation",
    "Role",
    "Is User Department Head (yes/no)",
  ];

  // Auto-detect template type from uploaded file headers
  const handleUserHeaderDetected = (detectedHeaderRow: any[]) => {
    if (!detectedHeaderRow || !Array.isArray(detectedHeaderRow)) return;
    const hasPasswordCol = detectedHeaderRow.some((col: any) => {
      const clean = String(col || "").replace(/\*/g, "").trim().toLowerCase();
      return clean === "password";
    });

    if (hasPasswordCol) {
      if (importMode !== "create") {
        setImportMode("create");
        toast.info("Detected Direct Create template (with password). Mode switched to Direct Create.");
      }
      return USER_CREATE_HEADERS;
    } else {
      if (importMode !== "invite") {
        setImportMode("invite");
        toast.info("Detected User Invitation template. Mode switched to Send Email Invitation.");
      }
      return USER_INVITE_HEADERS;
    }
  };

  // Import Template Download
  const handleDownloadUserTemplate = () => {
    generateUserUploadTemplate(importMode);
  };

  // Password Reset
  const handleResetPassword = async (selectedListItemSet?: Set<number>) => {
    const targetSet = selectedListItemSet && selectedListItemSet.size > 0
      ? selectedListItemSet
      : sel.includedSet;
    const userIds = Array.from(targetSet);

    const matchedUsers = list.filter((listitem) =>
      userIds.includes(listitem.user_id),
    );

    setSelectedUsersForReset(matchedUsers);
    setSelectedUsersIds(userIds);
    setResetPasswordDialog(true);
  };

  const handleChangePassword = async (selectedListItemSet?: Set<number>) => {
    const targetSet = selectedListItemSet && selectedListItemSet.size > 0
      ? selectedListItemSet
      : sel.includedSet;
    const userIds = Array.from(targetSet);

    const matchedUsers = list.filter((listitem) =>
      userIds.includes(listitem.user_id),
    );

    if (matchedUsers.length > 0) {
      setSelectedUserForDirectPassword(matchedUsers[0]);
      setAdminChangePasswordDialog(true);
    }
  };

  const handleConfirmAdminDirectChangePassword = async (payload: {
    userId: number;
    newPassword: string;
    sendEmailNotification: boolean;
  }) => {
    try {
      await adminDirectChangeUserPassword(payload);
      toast.success(
        `Password updated successfully for ${selectedUserForDirectPassword?.first_name || "user"}`,
      );
      setAdminChangePasswordDialog(false);
      setSelectedUserForDirectPassword(null);
    } catch (error: any) {
      console.error("Error updating user password:", error);
      toast.error(error.message || "Failed to update user password.");
      throw error;
    }
  };

  const handleConformResetPassword = async () => {
    if (!selectedUsersForReset || selectedUsersForReset.length === 0) {
      toast.warning("No users selected for reset.");
      setResetPasswordDialog(false);
      return;
    }

    try {
      const userIds = selectedUsersForReset.map((u) => u.user_id);

      await userPasswordReset(userIds, selectedUsersForReset);

      setResetPasswordDialog(false);
      setSelectedUsersForReset([]);
      setSelectedUsersIds([]);
    } catch (error) {
      console.error("Error resetting passwords:", error);
      toast.error("Failed to reset password(s).");
    }
  };

  // Sign Out All Sessions
  const handleSignOutAllSessions = (user_id: any) => {
    const response = handleLogoutAllByUserId(user_id);
  };

  const handleFilterChange = <T,>(
    setter: React.Dispatch<React.SetStateAction<T>>,
  ) => {
    return (value: T) => {
      setter(value);
      sel.clear();
    };
  };

  const handleReinvite = async (userLoginId: any) => {
    const result = await reinviteUser(userLoginId);

    if (result.success) {
      toast.success(result.message || "Invitation sent again");

      await loadUsers2?.();
      setDeleteDialog(false);
      setSelectedUsersToDelete([]);
      setSelectedUsersIds([]);
      sel.clear();
    }
  };

  const [selected, setSelected] = useState<any>(null);

  // On Selection Button Hide Show
  const selectedUsers = list?.filter((user) =>
    sel.isRowSelected(user.user_id),
  );

  const allSelectedActive =
    selectedUsers?.length > 0 && selectedUsers.every((u) => u.is_active === 1);
  const allSelectedInactive =
    selectedUsers?.length > 0 && selectedUsers.every((u) => u.is_active === 0);

  // ======================
  // TABLE COLUMNS DEFINITION
  // ======================
  const columns: DataTableColumn<any>[] = useMemo(() => [
    {
      key: "user_name",
      label: "User Name",
      renderCell: (row: any) => {
        const firstName = displayOrDash(row?.first_name);
        const lastName = displayOrDash(row?.last_name);
        const fullName =
          [firstName, lastName].filter((name) => name !== "-").join(" ") || "-";
        const initials =
          firstName === "-"
            ? ""
            : firstName
                .split(/\s+/)
                .map((name) => name[0])
                .join("");

        return (
          <div className="flex items-center gap-3">
            <Avatar className="size-8">
              <AvatarImage
                src={
                  row?.profile_image
                    ? `${process.env.NEXT_PUBLIC_API_URL}${row.profile_image}`
                    : undefined
                }
                alt={fullName}
              />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">{fullName}</div>
            </div>
          </div>
        );
      },
      sortable: true,
    },
    {
      key: "emp_id",
      label: "Employee ID",
      renderCell: (row: any) => displayOrDash(row?.emp_id),
      sortable: true,
    },
    {
      key: "users_business_email",
      label: "Email",
      renderCell: (row: any) => displayOrDash(row?.users_business_email),
      sortable: true,
    },
    {
      key: "phone_number",
      label: "Phone No.",
      renderCell: (row: any) => displayOrDash(row?.phone_number),
      sortable: true,
    },
    {
      key: "branch",
      label: "Branch",
      renderCell: (row: any) => displayOrDash(row?.user_branch?.branch_name),
      sortable: true,
    },
    {
      key: "role",
      label: "Role",
      renderCell: (row: any) => displayOrDash(row?.user_role?.role_name),
      sortable: true,
    },
    {
      key: "department",
      label: "Department",
      renderCell: (row: any) =>
        displayOrDash(row?.user_department?.department_name),
      sortable: true,
    },
    {
      key: "status",
      label: "Status",
      renderCell: (row: any) => {
        const state = displayOrDash(row?.user_state);
        if (state === "-") return "-";
        const badge = STATUS_BADGE[state] ?? STATUS_BADGE.UNKNOWN;

        if (row.canReinvite && state === "EXPIRED") {
          return (
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-1.5"
              onClick={() => handleReinvite(row.user_id)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reinvite
            </Button>
          );
        }

        return (
          <Badge
            className={
              badge.color === "green"
                ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900/60"
                : badge.color === "red"
                  ? "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/60"
                  : badge.color === "blue"
                    ? "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-900/60"
                    : "bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-900/60"
            }
          >
            {badge.label}
          </Badge>
        );
      },
      sortable: true,
    },
    {
      key: "last_login",
      label: "Last Login",
      renderCell: (row: any) => (
        <div>
          <div className="font-medium">
            {displayOrDash(row?.last_login) !== "-"
              ? formatDateTime(row.last_login)
              : "-"}
          </div>
        </div>
      ),
      sortable: true,
    },
  ], [formatDateTime]);

  // ======================
  // RENDER ACTIONS
  // ======================
  const hasAnyRowAction = hasViewAccess("Organization Setting", "User") || hasEditAccess("Organization Setting", "User") || hasToggleAccess("Organization Setting", "User") || hasDeleteAccess("Organization Setting", "User") || hasSpecialAccess("Organization Setting", "User", "reset_password") || hasSpecialAccess("Organization Setting", "User", "change_password") || hasSpecialAccess("Organization Setting", "User", "logout_all_session");
  const renderActions = (item: any) => {
    const isSuperAdmin = isSuperAdminUser(item);
    // Same rule as the backend: only a Super Admin may edit a Super Admin.
    const canManage = !isSuperAdmin || getCurrentRoleId() === SUPER_ADMIN_ROLE_ID;

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>

          {hasViewAccess("Organization Setting", "User") && (
            <DropdownMenuItem
              onClick={() => handleView(item.user_id)}
            >
              <Eye className="h-4 w-4 mr-2" />
              View
            </DropdownMenuItem>
          )}

          {canManage && hasEditAccess("Organization Setting", "User") && (
            <DropdownMenuItem
              onClick={() => handleEdit(item.user_id)}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </DropdownMenuItem>
          )}

          {hasSpecialAccess(
            "Organization Setting",
            "User",
            "reset_password",
          ) && item?.is_active === 1 ? (
            <DropdownMenuItem
              onClick={() => {
                const set = new Set([item.user_id]);
                handleResetPassword(set);
              }}
            >
              <Key className="h-4 w-4 mr-2" />
              Reset Password Link
            </DropdownMenuItem>
          ) : null}

          {canManage &&
          hasEditAccess("Organization Setting", "User") &&
          hasSpecialAccess(
            "Organization Setting",
            "User",
            "change_password",
          ) &&
          item?.is_active === 1 ? (
            <DropdownMenuItem
              onClick={() => {
                const set = new Set([item.user_id]);
                handleChangePassword(set);
              }}
            >
              <KeyRound className="h-4 w-4 mr-2" />
              Change Password
            </DropdownMenuItem>
          ) : null}

          {hasSpecialAccess(
            "Organization Setting",
            "User",
            "logout_all_session",
          ) && (
            <DropdownMenuItem
              onClick={() =>
                handleSignOutAllSessions(item.user_id)
              }
            >
              <LogOut className="h-4 w-4 mr-2" />
              Log out all sessions
            </DropdownMenuItem>
          )}

          {!isSuperAdmin &&
            (hasToggleAccess("Organization Setting", "User") ||
              hasDeleteAccess("Organization Setting", "User")) && (
              <DropdownMenuSeparator />
            )}

          {isSuperAdmin ? null : item.is_active === 1
            ? hasToggleAccess("Organization Setting", "User") && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedUsersToDisable(item);
                  setUserSetToDisable(
                    new Set([item.user_id]),
                  );
                  setShowDisableUserDialog(true);
                }}
                className="text-orange-600 dark:text-orange-400"
              >
                <Ban className="h-4 w-4 mr-2" />
                Mark as Inactive
              </DropdownMenuItem>
            )
            : hasToggleAccess("Organization Setting", "User") && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  handleActivate(
                    new Set([item.user_id]),
                  );
                }}
                className="text-green-600 dark:text-green-400"
              >
                <Shield className="h-4 w-4 mr-2" />
                Mark as Active
              </DropdownMenuItem>
            )}

          {!isSuperAdmin && hasDeleteAccess("Organization Setting", "User") && (
            <DropdownMenuItem
              onClick={() => {
                const set = new Set([item.user_id]);
                if (isUserInUse(item)) {
                  setCantDeleteDialog(true);
                } else {
                  handleDelete(item.user_id);
                }
              }}
              className="text-red-600 dark:text-red-400 hover:text-red-600 focus:text-red-600 dark:hover:text-red-400 dark:focus:text-red-400"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  return (
    <>
      <RoutePermissionGuard
        moduleName="Organization Setting"
        submoduleName="User"
      >
        <div className="space-y-6">
          <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-text-primary">
                User Settings
              </h2>
              <p className="text-text-secondary">
                Manage your User settings and preferences
              </p>
            </div>

            <div className="max-xl:flex-wrap flex items-center gap-2">
              {sel.mode !== "none" && (
                <div className="max-xl:flex-wrap flex items-center gap-2">
                  {hasToggleAccess("Organization Setting", "User") &&
                    allSelectedInactive && (
                      <Button
                        variant="outline"
                        className="flex items-center gap-2"
                        onClick={() => handleActivate(sel.includedSet)}
                      >
                        <CheckCircle className="h-4 w-4" />
                        Mark as Active ({sel.count})
                      </Button>
                    )}

                  {hasToggleAccess("Organization Setting", "User") &&
                    allSelectedActive && (
                      <Button
                        variant="outline"
                        className="flex items-center gap-2"
                        onClick={() => {
                          setSelectedUsersToDisable(null);
                          setUserSetToDisable(sel.includedSet);
                          setShowDisableUserDialog(true);
                        }}
                      >
                        <X className="h-4 w-4" />
                        Mark as Inactive ({sel.count})
                      </Button>
                    )}

                  {hasDeleteAccess("Organization Setting", "User") && (
                    <Button
                      variant="outline"
                      className="flex items-center gap-2"
                      onClick={() => {
                        if (blockedItems > 0) {
                          setCantDeleteDialog(true);
                          return;
                        }
                        handleDelete(sel.includedSet);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete ({(sel.count || 0).toLocaleString()})
                    </Button>
                  )}

                  {hasExportAccess("Organization Setting", "User") && (
                    <Button
                      variant="outline"
                      className="flex items-center gap-2"
                      onClick={() => handleExport(sel.includedSet)}
                    >
                      <Download className="h-4 w-4" />
                      Export ({(sel.count || 0).toLocaleString()})
                    </Button>
                  )}
                </div>
              )}

              {sel.mode === "none" && (
                <>
                  {hasImportAccess("Organization Setting", "User") && hasCreateAccess("Organization Setting", "User") && (
                    <RestrictedButton
                      featureId={3}
                      label="Import"
                      icon={<Upload className="h-4 w-4" />}
                      variant="outline"
                      className="flex items-center gap-2"
                      onClick={() => setImportDialog(true)}
                      refreshKey={restrictionRefreshKey}
                    />
                  )}

                  {hasCreateAccess("Organization Setting", "User") && (
                    <RestrictedButton
                      featureId={3}
                      label="Add User"
                      icon={<UserPlus className="h-4 w-4" />}
                      className="flex items-center gap-2"
                      onClick={handleAdd}
                      refreshKey={restrictionRefreshKey}
                    />
                  )}
                </>
              )}
            </div>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              {/* Search and Filter */}
              <div>
                <div className="max-lg:*:grow max-lg:*:basis-[140px] max-xl:flex-wrap flex items-center gap-4">
                  <div className="max-lg:basis-full! flex-1">
                    <SearchInput
                      value={searchTerm}
                      onChange={setSearchTerm}
                      placeholder="Search Users by User Name,Email and Role..."
                    />
                  </div>

                  <div className="max-lg:w-full max-xl:flex-wrap max-lg:[&>*]:flex-1 max-lg:[&>*]:min-w-[140px] flex gap-2">
                    <ShadCNSelect
                      value={
                        filterStatus.includes("All")
                          ? []
                          : statusOptions.filter((s) =>
                            filterStatus.includes(s.value),
                          )
                      }
                      onChange={(selectedOptions: any) => {
                        const values =
                          selectedOptions?.map((opt: any) => opt.value) || [];
                        handleFilterChange(setFilterStatus)(
                          values.length ? values : ["All"],
                        );
                      }}
                      options={statusOptions}
                      placeholder="All Status"
                      multi={true}
                      filter={true}
                      className="w-[130px]"
                    />

                    <ShadCNSelect
                      value={
                        filterBranches.includes("All")
                          ? []
                          : (branchOptions.length > 0 ? branchOptions : organizationBranches).filter((b: any) =>
                            filterBranches.includes(b.value),
                          )
                      }
                      onChange={(selectedOptions: any) => {
                        const values =
                          selectedOptions?.map((opt: any) => opt.value) || [];
                        handleFilterChange(setFilterBranches)(
                          values.length ? values : ["All"],
                        );
                      }}
                      options={branchOptions.length > 0 ? branchOptions : organizationBranches}
                      placeholder="All Branches"
                      multi={true}
                      filter={true}
                      className="w-[130px]"
                    />

                    <ShadCNSelect
                      value={
                        filterRoles.includes("All")
                          ? []
                          : roleOptions.filter((r) =>
                            filterRoles.includes(r.value),
                          )
                      }
                      onChange={(selectedOptions: any) => {
                        const values =
                          selectedOptions?.map((opt: any) => opt.value) || [];
                        handleFilterChange(setFilterRoles)(
                          values.length ? values : ["All"],
                        );
                      }}
                      options={roleOptions}
                      placeholder="All Roles"
                      multi={true}
                      filter={true}
                      className="w-[130px]"
                    />

                    <ShadCNSelect
                      value={
                        filterDepartments.includes("All")
                          ? []
                          : departmentOption.filter((d) =>
                            filterDepartments.includes(d.value),
                          )
                      }
                      onChange={(selectedOptions: any) => {
                        const values =
                          selectedOptions?.map((opt: any) => opt.value) || [];
                        handleFilterChange(setFilterDepartments)(
                          values.length ? values : ["All"],
                        );
                      }}
                      options={departmentOption}
                      placeholder="All Departments"
                      multi={true}
                      filter={true}
                      className="w-[130px]"
                    />

                    {isFilterActive() && (
                      <ClearFiltersButton onClick={clearAllFilters} />
                    )}
                  </div>
                </div>
              </div>

              <SelectionBar mode={sel.mode} count={sel.count} total={total ?? 0} pageRowCount={list?.length ?? 0} excludedCount={sel.excludedSet.size} noun="users" onSelectAll={sel.selectAllMatching} onClear={sel.clear} />

              {/* Reusable Table */}
              <ReusableTable
              emptyStateTitle="No users found"
                data={list}
                columns={columns}
                rowKey={(row) => row.user_id}
                columnOrder={columnOrder}
                onColumnOrderChange={setColumnOrder}
                visibleColumns={visibleColumns}
                columnWidths={columnWidths}
                onColumnWidthsChange={setColumnWidths}
                sortField={sortField}
                sortDirection={sortOrder?.toLowerCase() as "asc" | "desc"}
                onSortChange={(field, direction) => {
                  setSortField(field);
                  setSortOrder(direction === "asc" ? "ASC" : "DESC");
                }}
                headerState={sel.headerState}
                selectedRowKeys={selectedListItem}
                onRowToggle={(key, checked) => sel.toggleRow(key as number, checked)}
                onSelectAllChange={(checked: boolean) => sel.toggleAllMatching(checked)}
                renderActions={hasAnyRowAction ? renderActions : undefined}
                loading={isLoading}
                getRowClassName={(row) => (isSuperAdminUser(row) ? "opacity-50" : "")}
                isRowSelectable={isUserSelectable}
                selectable={true}
                containerClassName="[&_tbody_td]:py-2"
              />

              {/* ====================== PAGINATION ====================== */}
              <SmartPagination
                total={total}
                limit={pageLimit}
                currentPage={pageNumber}
                rangeStart={startRow}
                rangeEnd={Math.min(endRow, total)}
                hasNextPage={hasNextPage}
                hasPrevPage={hasPrevPage}
                disabled={isLoading}
                onNext={handleNextPage}
                onPrev={handlePrevPage}
                onFirst={handleFirstPage}
                onLast={handleLastPage}
                onJump={handleJumpPage}
                onLimitChange={handleLimitChange}
              />
            </CardContent>
          </Card>
        </div>
      </RoutePermissionGuard>

      {/* Add/Edit/View */}
      <UserAddEditView
        open={dialog}
        onOpenChange={(isOpen) => {
          setDialog(isOpen);
          if (!isOpen) {
            setUserId(null);
            setView(false);
          }
        }}
        userId={userId}
        view={view}
        organizationBranches={
          branchOptions.length > 0 ? branchOptions : organizationBranches
        }
        departmentOption={departmentOption}
        designationOptions={designationOptions}
        roleOptions={roleOptions}
        refreshList={refreshList}
      />

      {/* DELETE USER DIALOG */}
      <ConfirmDeleteDialog
        open={deleteDialog}
        setOpen={(open: boolean) => { setDeleteDialog(open); if (!open) { sel.clear(); } }}
        itemName="User"
        selectedCount={selectedUsersIds.length > 0 ? selectedUsersIds.length : sel.count}
        selectedItem={selectedUsersToDelete.length === 1 ? selectedUsersToDelete[0] : undefined}
        itemLabel="first_name"
        onConfirm={handleDeleteConfirm}
        loading={actionLoading}
      />

      {/* PASSWORD RESET DIALOG */}
      <ResetPasswordDialog
        open={resetPasswordDialog}
        onOpenChange={(open: boolean) => { setResetPasswordDialog(open); if (!open) { sel.clear(); } }}
        selectedUsersForReset={selectedUsersForReset}
        onConfirm={handleConformResetPassword}
      />

      {/* ADMIN DIRECT CHANGE PASSWORD DIALOG */}
      <AdminChangePasswordDialog
        open={adminChangePasswordDialog}
        onOpenChange={(open: boolean) => { setAdminChangePasswordDialog(open); if (!open) { sel.clear(); } }}
        targetUser={selectedUserForDirectPassword}
        onConfirm={handleConfirmAdminDirectChangePassword}
      />

      {/* DISABLE USER DIALOG */}
      <ConfirmDeactivateDialog
        open={showDisableUserDialog}
        setOpen={(open) => {
          setShowDisableUserDialog(open);
          if (!open) setSelectedUsersToDisable([]);
          if (!open) { sel.clear(); }
        }}
        itemName="User"
        selectedCount={
          userSetToDisable?.size
            ? userSetToDisable.size
            : selectedUsers.length > 0
              ? selectedUsers.length
              : sel.count
        }
        selectedItem={
          (userSetToDisable?.size === 1 || selectedUsers.length === 1)
            ? (Array.isArray(selectedUsersToDisable)
                ? (selectedUsersToDisable[0] ?? selectedUsers[0])
                : (selectedUsersToDisable ?? selectedUsers[0]))
            : undefined
        }
        itemLabel="first_name"
        state={disableRestrictions.reasons.length > 0 ? "blocked" : "confirm"}
        statusMessage="Users that are in use cannot be marked as inactive"
        restrictionReasons={disableRestrictions.reasons}
        onConfirm={handleDisableUser}
        loading={actionLoading}
      />

      {/* IMPORT DIALOG */}
      <ReusableImportModel
        open={importDialog}
        onOpenChange={(open: boolean) => {
          setImportDialog(open);
          if (!open) setImportMode("invite");
        }}
        title="Import Users"
        description={
          importMode === "create"
            ? "Ensure your file matches the direct create template (with custom password)."
            : "Ensure your file matches the user invitation template format."
        }
        downloadTemplate={handleDownloadUserTemplate}
        resetSignal={importMode}
        extraUploadContent={
          <div className="p-4 border rounded-lg bg-card text-card-foreground shadow-sm space-y-3">
            <Label className="text-sm font-semibold">Select User Import Mode:</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`flex items-start gap-3 p-3 rounded-md border cursor-pointer transition-all ${
                  importMode === "invite"
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border hover:bg-muted/50"
                }`}
              >
                <input
                  type="radio"
                  name="userImportMode"
                  value="invite"
                  checked={importMode === "invite"}
                  onChange={() => setImportMode("invite")}
                  className="mt-1"
                />
                <div className="text-sm">
                  <p className="font-medium text-foreground">Send Email Invitation</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Imports users in invited status and sends an email with a password setup link.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-3 rounded-md border cursor-pointer transition-all ${
                  importMode === "create"
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border hover:bg-muted/50"
                }`}
              >
                <input
                  type="radio"
                  name="userImportMode"
                  value="create"
                  checked={importMode === "create"}
                  onChange={() => setImportMode("create")}
                  className="mt-1"
                />
                <div className="text-sm">
                  <p className="font-medium text-foreground">Direct Create (With Custom Password)</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Imports verified users with predefined passwords for immediate login.
                  </p>
                </div>
              </label>
            </div>
          </div>
        }
        onHeaderDetected={handleUserHeaderDetected}
        headers={importMode === "create" ? USER_CREATE_HEADERS : USER_INVITE_HEADERS}
        parseRowsToPayload={(rows: any) =>
          rows.map(
            ([
              first_name,
              middle_name,
              last_name,
              users_business_email,
              phone_number,
              emp_id,
              branch,
              department,
              designation,
              role,
              is_department_head,
              password,
              force_password_change,
            ]: any) => {
              const hasPasswordInRow = password !== undefined && password !== null && String(password).trim() !== "";
              const isCreate = importMode === "create" || hasPasswordInRow;
              return {
                first_name,
                middle_name,
                last_name,
                users_business_email,
                phone_number,
                emp_id,
                branch,
                department,
                designation,
                role,
                is_department_head:
                  String(is_department_head || "")
                    .trim()
                    .toLowerCase() === "yes",
                is_active: true,
                invite_user: !isCreate,
                ...(isCreate && {
                  password:
                    password !== undefined && password !== null
                      ? String(password).trim()
                      : "",
                  force_password_change:
                    String(force_password_change || "")
                      .trim()
                      .toLowerCase() === "yes",
                }),
              };
            },
          )
        }
        previewColumns={
          importMode === "create"
            ? [
                { key: "first_name", label: "First Name", required: true, validate: (v: any) => importNameError("First Name", v) },
                { key: "middle_name", label: "Middle Name", required: false, validate: (v: any) => importNameError("Middle Name", v) },
                { key: "last_name", label: "Last Name", required: false, validate: (v: any) => importNameError("Last Name", v) },
                { key: "users_business_email", label: "Email", required: true },
                { key: "phone_number", label: "Phone Number", required: false },
                { key: "emp_id", label: "Employee ID", required: false },
                { key: "branch", label: "Branch", required: true, editable: false },
                {
                  key: "department",
                  label: "Department",
                  required: false,
                  editable: false,
                },
                {
                  key: "designation",
                  label: "Designation",
                  required: false,
                  editable: false,
                },
                { key: "role", label: "Role", required: true, editable: false },
                {
                  key: "is_department_head",
                  label: "Is User Department Head (yes/no)",
                  required: false,
                  editable: false,
                },
                {
                  key: "password",
                  label: "Password",
                  required: true,
                  validate: validateImportPassword,
                },
                {
                  key: "force_password_change",
                  label: "Force Password Change",
                  required: false,
                },
              ]
            : [
                { key: "first_name", label: "First Name", required: true, validate: (v: any) => importNameError("First Name", v) },
                { key: "middle_name", label: "Middle Name", required: false, validate: (v: any) => importNameError("Middle Name", v) },
                { key: "last_name", label: "Last Name", required: false, validate: (v: any) => importNameError("Last Name", v) },
                { key: "users_business_email", label: "Email", required: true },
                { key: "phone_number", label: "Phone Number", required: false },
                { key: "emp_id", label: "Employee ID", required: false },
                { key: "branch", label: "Branch", required: true, editable: false },
                {
                  key: "department",
                  label: "Department",
                  required: false,
                  editable: false,
                },
                {
                  key: "designation",
                  label: "Designation",
                  required: false,
                  editable: false,
                },
                { key: "role", label: "Role", required: true, editable: false },
                {
                  key: "is_department_head",
                  label: "Is User Department Head (yes/no)",
                  required: false,
                  editable: false,
                },
              ]
        }
        uploadUrl="/organizational-profile/bulk-excle-import-user"
        onSuccess={refreshList}
        headerRowNumber={7}
      />

      {/* CANNOT DELETE USER DIALOG */}
      <ActionBlockedDialog
        open={cantDeleteDialog}
        setOpen={(open: boolean) => { setCantDeleteDialog(open); if (!open) { sel.clear(); } }}
        itemName="User"
        instructions={[
          "Reassign the records that use this user before deleting.",
          "Once the user is no longer in use, deletion will be allowed.",
        ]}
      />
    </>
  );
};

export default UserPage;
