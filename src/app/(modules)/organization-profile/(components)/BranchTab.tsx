import { ActiveStatusBadge } from "@/app/(common)/(components)/(models)/badges";
import {
  CancelActionButton,
  ClearFiltersButton,
  CreateActionButton,
} from "@/app/(common)/(components)/(models)/buttons";
import {
  AlertTriangle,
  Ban,
  Building2,
  CheckCircle,
  DownloadIcon,
  Edit,
  Eye,
  MapPin,
  MoreVertical,
  Plus,
  Search,
  Shield,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/(common)/(components)/(models)/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/(common)/(components)/(models)/dropdown-menu";
import { Input } from "@/app/(common)/(components)/(models)/input";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/app/(common)/(components)/(models)/alert-dialog";
import {
  activatebranches,
  branchesExport,
  createOrgBranch,
  deactivatebranches,
  deleteBranches,
  downloadBranchImportTemplate,
  getOrgBranches,
} from "@/services/branchApi";

import { fetchContactInfo } from "../organizationProfileApi";

import { SmartPagination } from "@/app/(common)/(components)/(models)/pagination";
import { DataTableColumn, ReusableTable, SelectionBar } from "@/app/(common)/(components)/(models)/tables";
import {
  useSmartPagination,
  type LoadArgs,
  type ServerMeta,
} from "@/shared/hooks/useSmartPagination";
import { useServerSideSelection } from "@/app/(common)/hooks/useServerSideSelection";

import { RestrictedButton } from "@/app/(common)/(components)/(models)/RestrictedButton";
import BranchAddEditView from "./AddEditViewBranch";

import { useDebounce } from "@/shared/hooks/useDebounce";
import { buildListViewDto } from "@/shared/utils/payloadForDto";
import { RoutePermissionGuard } from "@/app/permissions/RoutePermissionGuard";
import {
  hasCreateAccess,
  hasDeleteAccess,
  hasEditAccess,
  hasExportAccess,
  hasImportAccess,
  hasToggleAccess,
  hasViewAccess,
} from "@/shared/utils/permissionChecks";
import { ShadCNSelect } from "@/app/(common)/(components)/(models)/dropdowns";
import {
  ActionBlockedDialog,
  ConfirmDeactivateDialog,
  ConfirmDeleteDialog,
} from "@/app/(common)/(components)/(models)/modals";
import { useCount } from "@/app/(modules)/contexts/CountContext";
import ReusableImportModel from "@/app/(common)/(components)/(models)/import";
import { isBranchDeactivateBlocked, isBranchDeleteBlocked } from "../utils";

// ======================
// CURSOR TYPE DEFINITION
// ======================

const BranchTab = ({ refreshList2 }: any) => {

  const { decrement, increment } = useCount();
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 700);
  const [sortField, setSortField] = useState("branch_code");
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("ASC");
  const [filterStatus, setFilterStatus] = useState<string[]>(["All"]);

  // CAN NOT DEACTIVATE DIALOG STATES
  const [cannotDeactivateDialog, setShowCannotDeactivateDialog] = useState(false);
  const [failedDeactivateItems, setFailedDeactivatesItems] = useState<any[]>([]);

  const [list, setList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [dialog, setDialog] = useState(false);
  const [view, setView] = useState(false);
  const [userId, setUserId] = useState<string | number | null>(null);

  const [showSetPrimaryDialog, setShowSetPrimaryDialog] = useState(false);

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [showHeadOfficeDeleteWarning, setShowHeadOfficeDeleteWarning] =
    useState(false);
  const [deletingHeadOffice, setDeletingHeadOffice] = useState<any>(null);

  const [selectedBranchesToDelete, setSelectedBranchesToDelete] = useState<any[]>([]);
  const [selectedUsersIds, setSelectedUsersIds] = useState<number[]>([]);
  const [selectedBranchesIds, setSelectedBranchesIds] = useState<number[]>([]);
  const [importDialog, setImportDialog] = useState(false);

  // ======================
  // HANDLE SORT (page reset handled by the effect below)
  // ======================

  const actionScopeDto = useMemo(() => {
    const statusFilter: number[] = [];
    if (filterStatus.includes("Active")) statusFilter.push(1);
    if (filterStatus.includes("Inactive")) statusFilter.push(0);
    return {
      dynamicFilters: { is_active: statusFilter },
      searchQuery: debouncedSearch.trim(),
      sortField,
      sortDirection: sortOrder?.toLowerCase() as "asc" | "desc",
    };
  }, [filterStatus, debouncedSearch, sortField, sortOrder]);

  const isFilterActive = () => !filterStatus.includes("All") || Boolean(searchTerm.trim());

  // ReusableTable column layout states
  const [columnOrder, setColumnOrder] = useState<string[]>([
    "branch_code",
    "branch_name",
    "is_active",
  ]);

  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({
    branch_code: 180,
    branch_name: 220,
    is_active: 120,
  });

  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>({
    branch_code: true,
    branch_name: true,
    is_active: true,
  });

  const columns: DataTableColumn<any>[] = useMemo(() => [
    {
      key: "branch_code",
      label: "Branch Code",
      renderCell: (row: any) => row.branch_code ?? "--",
    },
    {
      key: "branch_name",
      label: "Branch Name",
      renderCell: (row: any) => (
        <div className="flex items-center gap-2">
          <span>{row.branch_name ?? "--"}</span>

          {row.type_code?.toLowerCase() === "head_office" && (
            <Badge
              variant="outline"
              className="border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 px-1.5 py-0 text-[10px] font-medium text-amber-700 dark:text-amber-400"
            >
              <Building2 className="mr-1 h-2.5 w-2.5" />
              Head Office
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: "is_active",
      label: "Status",
      renderCell: (row: any) => (
        <ActiveStatusBadge isActive={row.is_active} />
      ),
    },
  ], []);



  const hasAnyRowAction = hasViewAccess("Organization Setting", "Branch") || hasEditAccess("Organization Setting", "Branch") || hasToggleAccess("Organization Setting", "Branch") || hasDeleteAccess("Organization Setting", "Branch");
  const renderActions = (item: any) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>

        {hasViewAccess(
          "Organization Setting",
          "Branch"
        ) && (
            <DropdownMenuItem
              onClick={() => handleView(item.branch_id)}
            >
              <Eye className="h-4 w-4 mr-2" />
              View
            </DropdownMenuItem>
          )}

        {hasEditAccess(
          "Organization Setting",
          "Branch"
        ) && (
            <DropdownMenuItem
              onClick={() => handleEdit(item.branch_id)}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </DropdownMenuItem>
          )}

        {(hasToggleAccess(
          "Organization Setting",
          "Branch"
        ) ||
          hasDeleteAccess(
            "Organization Setting",
            "Branch"
          )) && <DropdownMenuSeparator />}

        {item.is_active === 1
          ? hasToggleAccess(
            "Organization Setting",
            "Branch"
          ) && (
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();

                if (item.type_code?.toLowerCase() === "head_office") {
                  const blockItem = [
                    {
                      id: item.branch_id,
                      name: item.branch_name,
                      message:
                        "Head Office branch cannot be deactivated. Please designate another branch as the Head Office first.",
                    },
                  ];
                  setFailedDeactivatesItems(blockItem);
                  setShowCannotDeactivateDialog(true);
                  return;
                }

                if (isBranchDeactivateBlocked(item)) {
                  const blockItem = [
                    {
                      id: item.branch_id,
                      name: item.branch_name,
                      message: "Branch is in use. Cannot deactivate.",
                    },
                  ];
                  setFailedDeactivatesItems(blockItem);
                  setShowCannotDeactivateDialog(true);
                  return;
                }

                // NA-2859: confirm first
                setBranchesToDeactivate(new Set<number>([item.branch_id]));
                setConfirmBranchItem(item);
                setShowDisableBranchDialog(true);
              }}
              className="text-orange-600 dark:text-orange-400"
            >
              <Ban className="h-4 w-4 mr-2" />
              Mark as Inactive
            </DropdownMenuItem>
          )
          : hasToggleAccess(
            "Organization Setting",
            "Branch"
          ) && (
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                // Activating needs no confirmation (only Mark as Inactive does)
                handleActivate(new Set([item.branch_id]));
              }}
              className="text-green-600 dark:text-green-400"
            >
              <Shield className="h-4 w-4 mr-2" />
              Mark as Active
            </DropdownMenuItem>
          )}

        {hasDeleteAccess(
          "Organization Setting",
          "Branch"
        ) && (
            <DropdownMenuItem
              onClick={() => {
                if (isBranchDeleteBlocked(item)) {
                  setCantDeleteDialog(true);
                  setBlockedItems(1);
                } else {
                  const singleUserSet = new Set<number>([
                    item?.branch_id,
                  ]);
                  handleDelete(singleUserSet);
                }
              }}
              className="text-red-600 dark:text-red-400 hover:text-red-600 focus:text-red-600 dark:hover:text-red-400 dark:focus:text-red-400"
            >
              <Trash2 className="h-4 w-4 mr-2" /> Delete
            </DropdownMenuItem>
          )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  // FORM RELATED

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);
  const [branchId, setBranchId] = useState<string | number | null>(null);
  const [branch, setbranch] = useState<string | number | null>(null);

  const [restrictionRefreshKey, setRestrictionRefreshKey] = useState(0);
  const [branchCountRefreshKey, setBranchCountRefreshKey] = useState(0);

  const [cantDeleteDialog, setCantDeleteDialog] = useState(false);
  const [blockedItems, setBlockedItems] = useState(0);

  const statusOptions = [
    { value: "Active", label: "Active" },
    { value: "Inactive", label: "Inactive" },
  ];

  const allColumnsVisible = {
    branch_id: true,
    branch_name: true,
    branch_code: true,
    is_active: true,
    created_at: true,
    updated_at: true,

    gst_no: true,
    city_id: true,
    country_id: true,
    branch_street: true,
    branch_landmark: true,
    city: true,
    state: true,
    country: true,
    pincode: true,
    established_date: true,
    contact_number: true,
    branch_email: true,
    alternative_contact_number: true,
  };

  // ======================
  // UNIFIED KEYSET PAGINATION (SmartPagination + useSmartPagination)
  // The hook owns cursors/page state; we only supply a loader + read its output.
  // ======================
  const loader = useCallback(
    async (args: LoadArgs): Promise<ServerMeta> => {
      setIsLoading(true);
      try {
        const statusFilter: number[] = [];
        if (filterStatus.includes("Active")) statusFilter.push(1);
        if (filterStatus.includes("Inactive")) statusFilter.push(0);

        const dto = buildListViewDto({
          dynamicFilters: { is_active: statusFilter },
          searchQuery: debouncedSearch.trim(),
          sortField,
          sortDirection: sortOrder?.toLowerCase() as "asc" | "desc",
          pageLimit: args.limit,
          visibleColumnsMap: allColumnsVisible,
          cursor: args.cursor ?? null,   // opaque token — never inspected
          direction: args.direction,
          page: args.page,               // numbered jump (offset)
          jumpToLast: args.jumpToLast,   // cheap last page
          knownTotal: args.knownTotal,   // skip COUNT(*) while navigating pages
        });

        const result = await getOrgBranches(dto);
        setList(result.list || []);
        return result.meta as ServerMeta;
      } catch (error) {
        console.error("Error loading data:", error);
        toast.error("Failed to load branches");
        return {
          total: 0, totalPages: 1, currentPage: 1, limit: args.limit, count: 0,
          hasNextPage: false, hasPrevPage: false,
          startCursor: null, endCursor: null, nextCursor: null, prevCursor: null,
        };
      } finally {
        setIsLoading(false);
      }
    },
    [filterStatus, debouncedSearch, sortField, sortOrder] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const pg = useSmartPagination(loader, 10);

  // Aliases so the rest of the component keeps its existing variable names.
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

  const sel = useServerSideSelection<any, number>({
    rows: list,
    rowKey: (r: any) => r.branch_id,
    total,
    listDto: actionScopeDto,
  });

  const isSelectAll = sel.isSelectAll;
  const excludeListItem = sel.excludedSet;

  const selectedRowsOnPage = useMemo(
    () => list.filter((r: any) => sel.isRowSelected(r.branch_id)),
    [list, sel]
  );

  const selectedListItem = useMemo(
    () => new Set<number>(selectedRowsOnPage.map((r: any) => r.branch_id)),
    [selectedRowsOnPage]
  );

  const selectedItemData = useMemo(() => {
    if (sel.count === 1 && selectedRowsOnPage.length === 1) {
      return selectedRowsOnPage[0];
    }
    return null;
  }, [sel.count, selectedRowsOnPage]);



  const clearAllFilters = () => {
    setFilterStatus(["All"]);
    setSearchTerm("");
    setSortField("branch_code");
    setSortOrder("ASC");
    sel.clear();
  };

  const handleLimitChange = pg.onLimitChange;

  // Reload from page 1 whenever filters / search / sort change.
  useEffect(() => {
    pg.onFirst();
    sel.clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus, debouncedSearch, sortField, sortOrder]);

  // ======================
  // REFRESH LIST — stays on current page.
  // ======================
  const refreshList = async () => {
    await pg.reload();
  };

  // organization as primary branch
  const makeOrgnizationAsPrimaryBranch = () => {
    setShowSetPrimaryDialog(true);
  };

  const confirmOrganizationMakeAsPrimary = async () => {
    try {
      const orgResponse = await fetchContactInfo();

      const branchPayload = {
        branch_name: orgResponse.organizationName,
        occupancy_type: "head_office",
        contact_number: orgResponse.contactNumber?.toString() || null,
        branch_email: orgResponse.email || "",
        branch_street: orgResponse.hqAddressFields?.street || "",
        branch_landmark: orgResponse.hqAddressFields?.landmark || "",
        city: orgResponse.hqAddressFields?.city || "",
        state: orgResponse.hqAddressFields?.state || "",
        pincode: orgResponse.hqAddressFields?.postalCode?.toString() || null,
        country: orgResponse.hqAddressFields?.country || "",
      };

      setIsSubmitting(true);
      const response = await createOrgBranch(branchPayload);

      if (response?.success) {
        toast.success(response.message || "Branch created successfully as primary!");
        increment("branches");
        setShowSetPrimaryDialog(false);
        await refreshList();
        setRestrictionRefreshKey((prev) => prev + 1);
      } else {
        toast.error("Branch creation failed: " + (response?.message || ""));
      }
    } catch (error: any) {
      console.error("Error creating branch from org profile:", error);

      if (error?.message) {
        toast.error(error.message);
      } else {
        toast.error("Something went wrong.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // add branch
  const handleAdd = () => {
    setBranchId(null);
    setView(false);
    setDialog(true);
  };
  // view branch
  const handleView = async (branch_id: any) => {
    setBranchId(branch_id);
    setView(true);
    setDialog(true);
  };

  // edit branch
  const handleEdit = async (branch_id: any) => {
    setBranchId(branch_id);
    setView(false);
    setDialog(true);
  };
  const [showDisableBranchDialog, setShowDisableBranchDialog] = useState(false);
  const [branchesToDeactivate, setBranchesToDeactivate] = useState<Set<number>>(new Set());
  // NA-2859: confirmation before single-row Mark as Inactive
  const [confirmBranchItem, setConfirmBranchItem] = useState<any | null>(null);

  const handleActivate = async (selectedListItemSet?: Set<number>) => {
    const hasExplicit = selectedListItemSet && selectedListItemSet.size > 0;
    if (!hasExplicit && sel.includedSet.size === 0 && !sel.isSelectAll) {
      console.warn("No branch selected for activation.");
      return;
    }

    const payload =
      !hasExplicit && sel.isSelectAll
        ? { ...actionScopeDto, ...sel.toPayload() }
        : Array.from(hasExplicit ? selectedListItemSet! : sel.includedSet);

    try {
      const result = await activatebranches(payload);

      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }

      setDeleteDialog(false);
      setSelectedBranchesToDelete([]);
      setSelectedUsersIds([]);
      sel.clear();

      await refreshList();
    } catch (error: any) {
      toast.error(error.message || "Failed to activate branches");
    }
  };

  const handleDeactivate = async (selectedListItemSet?: Set<number>) => {
    const hasExplicit = selectedListItemSet && selectedListItemSet.size > 0;
    if (!hasExplicit && sel.includedSet.size === 0 && !sel.isSelectAll) {
      console.warn("No branch selected for deactivation.");
      return;
    }

    const useBulkPayload = !hasExplicit && sel.isSelectAll;
    const selectedIds = useBulkPayload
      ? []
      : Array.from(hasExplicit ? selectedListItemSet! : sel.includedSet);

    const blockedHeadOfficeList = list.filter(
      (item) =>
        (useBulkPayload
          ? sel.isRowSelected(item.branch_id)
          : selectedIds.includes(item.branch_id)) &&
        item.type_code?.toLowerCase() === "head_office"
    );
    if (blockedHeadOfficeList.length > 0) {
      const failedItems = blockedHeadOfficeList.map((item) => ({
        id: item.branch_id,
        name: item.branch_name,
        message:
          "Head Office branch cannot be deactivated. Please designate another branch as the Head Office first.",
      }));
      setFailedDeactivatesItems(failedItems);
      setShowCannotDeactivateDialog(true);
      return;
    }

    const blockedItemsList = list.filter(
      (item) =>
        (useBulkPayload
          ? sel.isRowSelected(item.branch_id)
          : selectedIds.includes(item.branch_id)) && isBranchDeactivateBlocked(item)
    );
    if (blockedItemsList.length > 0) {
      const failedItems = blockedItemsList.map((item) => ({
        id: item.branch_id,
        name: item.branch_name,
        message: "Branch is in use. Cannot deactivate.",
      }));
      setFailedDeactivatesItems(failedItems);
      setShowCannotDeactivateDialog(true);
      return;
    }

    const payload = useBulkPayload
      ? { ...actionScopeDto, ...sel.toPayload() }
      : selectedIds;

    try {
      const result = await deactivatebranches(payload);

      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }

      setDeleteDialog(false);
      setSelectedBranchesToDelete([]);
      setSelectedUsersIds([]);
      sel.clear();

      await refreshList();
    } catch (error: any) {
      toast.error(error.message || "Failed to deactivate branches");
    }
  };

  // Delete Branches
  const handleDelete = (selectedListItemSet: Set<number> | number) => {
    const isBulkAll =
      selectedListItemSet instanceof Set &&
      selectedListItemSet.size === 0 &&
      sel.isSelectAll;

    let selectedIds: number[] = [];
    if (!isBulkAll) {
      if (selectedListItemSet instanceof Set) {
        selectedIds = selectedListItemSet.size > 0
          ? Array.from(selectedListItemSet)
          : Array.from(sel.includedSet);
      } else {
        selectedIds = [selectedListItemSet];
      }
    }

    const matchedBranches = list.filter((listitem) =>
      isBulkAll
        ? sel.isRowSelected(listitem.branch_id)
        : selectedIds.includes(listitem.branch_id)
    );

    setSelectedBranchesToDelete(matchedBranches);
    setSelectedUsersIds(selectedIds);

    const headOfficeBranch = matchedBranches.find(
      (b) => b.type_code?.toLowerCase() === "head_office"
    );

    if (headOfficeBranch) {
      setDeletingHeadOffice(headOfficeBranch);
      setShowHeadOfficeDeleteWarning(true);
    } else {
      setDeleteDialog(true);
    }
  };

  const handleCancelHeadOfficeDelete = () => {
    setShowHeadOfficeDeleteWarning(false);
    setSelectedBranchesToDelete([]);
    setSelectedUsersIds([]);
    setDeletingHeadOffice(null);
  };

  const handleDeleteConfirm = async () => {
    const useBulkPayload = sel.isSelectAll && selectedUsersIds.length === 0;
    if (!useBulkPayload && selectedUsersIds.length === 0) return;

    try {
      const result = await deleteBranches(
        useBulkPayload
          ? { ...actionScopeDto, ...sel.toPayload() }
          : selectedUsersIds
      );
      const { deleted = [], failed = [] } = result || {};

      if (failed.length > 0 && deleted.length === 0) {
        toast.error(
          failed[0]?.message ||
          "Branch cannot be deleted because it is in use."
        );
      } else if (failed.length > 0 && deleted.length > 0) {
        deleted.forEach(() => decrement("branches"));
        toast.success(`${deleted.length} deleted, ${failed.length} failed`);
        refreshList();
        refreshList2?.();
      } else if (deleted.length > 0) {
        deleted.forEach(() => decrement("branches"));
        toast.success(
          selectedUsersIds.length === 1 && selectedBranchesToDelete[0]
            ? `Branch "${selectedBranchesToDelete[0].branch_name}" deleted successfully`
            : `${deleted.length} branches deleted successfully`
        );
        refreshList();
        refreshList2?.();
      } else {
        toast.error("Failed to delete branch(es).");
      }

      setDeleteDialog(false);
      setShowHeadOfficeDeleteWarning(false);
      setSelectedBranchesToDelete([]);
      setSelectedUsersIds([]);
      setDeletingHeadOffice(null);
      sel.clear();

      await refreshList();
      setRestrictionRefreshKey((prev) => prev + 1);
    } catch (error) {
      console.error("Delete failed", error);
      toast.error("Failed to delete branch(es). Please try again.");
    }
  };

  // handle export branch
  const handleExport = (selectedListItemSet?: Set<number>) => {
    const payload = sel.toPayload();

    const statusFilter: number[] = [];
    if (filterStatus.includes("Active")) statusFilter.push(1);
    if (filterStatus.includes("Inactive")) statusFilter.push(0);

    const dto = buildListViewDto({
      dynamicFilters: {
        status: statusFilter,
      },
      searchQuery: debouncedSearch.trim(),
      sortField,
      sortDirection: sortOrder?.toLowerCase() as "asc" | "desc",
      currentPage: 1,
      pageLimit: 0,
      visibleColumnsMap: allColumnsVisible,
    }) as any;

    dto.isSelectAll = payload.isSelectAll;
    dto.excludeIds = payload.excludeIds || [];

    if (!payload.isSelectAll) {
      // Pass all cross-page selected IDs from sel.includedSet
      dto.selectedIds = Array.from(sel.includedSet);
    }

    branchesExport(dto);
  };

  // BULK IMPORT LOGIC
  const [showImportDialog, setShowImportDialog] = useState(false);

  // import template download
  const handleDownloadTemplate = () => {
    downloadBranchImportTemplate();
  };


  const handleStatusChange = (status: any[]) => {
    setFilterStatus(status);
    sel.clear();
  };


  // On Selection Button Hide Show
  const selectditem = list.filter((item) =>
    sel.isRowSelected(item.branch_id)
  );

  const allSelectedActive =
    selectditem.length > 0 && selectditem.every((u) => u.is_active === 1);

  const allSelectedInactive =
    selectditem.length > 0 && selectditem.every((u) => u.is_active === 0);

  const mixedSelected = !allSelectedActive && !allSelectedInactive;


  const branchImportSchema = [
    { key: "branch_name", label: "Branch Name", required: true },
    { key: "branch_street", label: "Street", required: false },
    { key: "branch_landmark", label: "Landmark", required: false },
    { key: "city", label: "City", required: false },
    { key: "state", label: "State", required: false, editable: false },
    { key: "pincode", label: "Pincode", required: false },
    { key: "country", label: "Country", required: false, editable: false },
  ];

  const headers = branchImportSchema.map((col) => col.label);


  const previewColumns = branchImportSchema;


  const parseRowsToPayload = (rows: any[]) =>
    rows.map((row) =>
      row.reduce((acc: any, value: any, index: number) => {
        const key = branchImportSchema[index]?.key;
        if (key) acc[key] = value;

        return acc;
      }, { is_active: true }) // 👈 add default here
    );


  const isSearching =
    debouncedSearch?.length > 0 ||
    (filterStatus?.length > 0 && !filterStatus.includes("All"));


  return (
    <>
      <RoutePermissionGuard
        moduleName="Organization Setting"
        submoduleName="Branch"
      >
        <Card className="overflow-hidden">
          <CardHeader
            className="flex items-center justify-between 
 bg-gradient-to-r from-indigo-500/10 to-purple-500/5 
 border-b border-border/60 
 px-[21px] py-[10px]"
          >
            <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between w-full">
              {/* LEFT */}
              <CardTitle className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-500/10 rounded-lg flex items-center justify-center">
                  <MapPin className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                </div>

                <div className="leading-tight">
                  <h3 className="text-xl font-bold text-main">
                    Branch Management
                  </h3>
                  <p className="text-sm text-sub">
                    Manage company branches
                  </p>
                </div>
              </CardTitle>

              {/* RIGHT */}
              <div className="max-xl:flex-wrap flex gap-2">
                {sel.mode !== "none" && (
                  <>
                    {allSelectedInactive &&
                      hasToggleAccess("Organization Setting", "Branch") && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-10 flex items-center gap-2"
                          onClick={() => handleActivate(sel.includedSet)}
                        >
                          <CheckCircle className="h-4 w-4" />
                          Mark as Active ({sel.count})
                        </Button>
                      )}

                    {allSelectedActive &&
                      hasToggleAccess("Organization Setting", "Branch") && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-10 flex items-center gap-2"
                          onClick={() => {
                            const blockedHeadOfficeItems = list.filter(
                              (item) =>
                                sel.isRowSelected(item.branch_id) &&
                                item.type_code?.toLowerCase() === "head_office"
                            );

                            if (blockedHeadOfficeItems.length > 0) {
                              const failedItems = blockedHeadOfficeItems.map(
                                (item) => ({
                                  id: item.branch_id,
                                  name: item.branch_name,
                                  message:
                                    "Head Office branch cannot be deactivated. Please designate another branch as the Head Office first.",
                                })
                              );
                              setFailedDeactivatesItems(failedItems);
                              setShowCannotDeactivateDialog(true);
                              return;
                            }

                            const blockedItems = list.filter(
                              (item) =>
                                sel.isRowSelected(item.branch_id) &&
                                isBranchDeactivateBlocked(item)
                            );

                            if (blockedItems.length > 0) {
                              const failedItems = blockedItems.map((item) => ({
                                id: item.branch_id,
                                name: item.branch_name,
                                message:
                                  "Branch is in use. Cannot deactivate.",
                              }));
                              setFailedDeactivatesItems(failedItems);
                              setShowCannotDeactivateDialog(true);
                              return;
                            }

                            setBranchesToDeactivate(sel.includedSet);
                            setConfirmBranchItem(null);
                            setShowDisableBranchDialog(true);
                          }}
                        >
                          <X className="h-4 w-4" />
                          Mark as Inactive ({sel.count})
                        </Button>
                      )}

                    {hasDeleteAccess("Organization Setting", "Branch") && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-10 flex items-center gap-2"
                        onClick={() => {
                          const hasBlockedOnPage = list.some(
                            (item) =>
                              sel.isRowSelected(item.branch_id) &&
                              isBranchDeleteBlocked(item)
                          );
                          if (hasBlockedOnPage) {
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

                    {hasExportAccess("Organization Setting", "Branch") && (
                      <Button
                        onClick={() => handleExport(sel.includedSet)}
                        variant="outline"
                        size="sm"
                        className="h-10 flex items-center gap-2"
                      >
                        <DownloadIcon className="h-4 w-4" />
                        Export ({(sel.count || 0).toLocaleString()})
                      </Button>
                    )}
                  </>
                )}

                {sel.mode === "none" && (
                  <>
                    {hasImportAccess("Organization Setting", "Branch") && (
                      <RestrictedButton
                        featureId={1}
                        label="Import"
                        icon={<Upload className="h-4 w-4" />}
                        variant="outline"
                        className="flex items-center gap-2 h-10"
                        onClick={() => setShowImportDialog(true)}
                        refreshKey={restrictionRefreshKey}
                      />
                    )}

                    {hasCreateAccess("Organization Setting", "Branch") && (
                      <RestrictedButton
                        featureId={1}
                        label="Add Branch"
                        icon={<Plus className="h-4 w-4" />}
                        className="flex items-center gap-2 h-10 bg-brand-primary text-white"
                        onClick={handleAdd}
                        refreshKey={restrictionRefreshKey}
                      />
                    )}
                  </>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-5 pt-0.5">
            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
              <div className="flex-1">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search Branch Name..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 h-10 border border-border bg-background dark:bg-background text-sm placeholder:text-sub focus:border-primary/50 focus:ring-1 focus:ring-primary/50"
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-2 items-center">
                <div className="flex-1">
                  <ShadCNSelect
                    value={
                      filterStatus?.includes("All")
                        ? []
                        : statusOptions
                          .filter((s) => filterStatus.includes(s.value))
                          .map((s) => ({ value: s.value, label: s.label }))
                    }
                    onChange={(selectedOptions: any) => {
                      const values =
                        selectedOptions?.map((opt: any) => opt.value) || [];
                      handleStatusChange(values.length ? values : ["All"]);
                    }}
                    options={statusOptions.map((s: any) => ({
                      value: s.value,
                      label: s.label,
                    }))}
                    placeholder="All Status"
                    multi={true}
                    filter={true}
                    className="w-[130px] shrink-0 h-10 border-border"
                  />
                </div>

                {isFilterActive() && (
                  <ClearFiltersButton onClick={clearAllFilters} />
                )}
              </div>
            </div>

            <SelectionBar mode={sel.mode} count={sel.count} total={total ?? 0} pageRowCount={list.length} excludedCount={sel.excludedSet.size} noun="branches" pageSelectionText={`${sel.count.toLocaleString()} branch(es) selected on this page.`} onSelectAll={sel.selectAllMatching} onClear={sel.clear} />

            <ReusableTable
              data={list}
              columns={columns}
              rowKey={(row) => row.branch_id}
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
              selectedRowKeys={selectedListItem}
              onRowToggle={(key: string | number, checked: boolean) =>
                sel.toggleRow(key as number, checked)
              }
              headerState={sel.headerState}
              onSelectAllChange={(checked: boolean) => sel.toggleAllMatching(checked)}
              renderActions={hasAnyRowAction ? renderActions : undefined}
              loading={isLoading}
              emptyStateTitle="No branches found"
              emptyStateDescription="Create a new branch"
              emptyStateActions={
                hasCreateAccess("Organization Setting", "Branch") && (
                  <>
                    <CreateActionButton onClick={handleAdd}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Branch
                    </CreateActionButton>
                    {total === 0 &&
                      debouncedSearch.trim().length === 0 &&
                      (filterStatus.length === 0 || filterStatus.includes("All")) && (
                        <Button onClick={makeOrgnizationAsPrimaryBranch}>
                          <Star className="h-4 w-4 mr-2" />
                          Mark Organization as Primary Branch
                        </Button>
                      )}
                  </>
                )
              }
            />

            {/* ====================== PAGINATION ====================== */}
            <div className="mt-6">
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
            </div>
          </CardContent>
        </Card>
      </RoutePermissionGuard>

      {/* primary branch alert */}
      <AlertDialog
        open={showSetPrimaryDialog}
        onOpenChange={(open: boolean) => { setShowSetPrimaryDialog(open); if (!open) { sel.clear(); } }}
      >
        <AlertDialogContent onEscapeKeyDown={(e) => e.preventDefault()}>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              Set as Primary Branch
            </AlertDialogTitle>

            <AlertDialogDescription>
              Are you sure you want to set this branch as the organization's
              primary branch? This will make it the default branch for all
              operations.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <CancelActionButton dialogCancel
              className="!bg-background hover:!bg-muted !border-border !text-foreground gap-2 flex items-center"
              disabled={isSubmitting}
            >
              {null}
              Cancel
            </CancelActionButton>
            <AlertDialogAction
              onClick={confirmOrganizationMakeAsPrimary}
              disabled={isSubmitting}
              className="bg-yellow-500 hover:bg-yellow-600"
            >
              {isSubmitting ? "Setting..." : "Set as Primary"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ConfirmDeleteDialog
        open={deleteDialog}
        setOpen={(open: boolean) => {
          setDeleteDialog(open);
          if (!open) setSelectedBranchesToDelete([]);
          if (!open) { sel.clear(); }
        }}
        itemName="Branch"
        selectedCount={
          selectedBranchesToDelete.length > 0
            ? selectedBranchesToDelete.length
            : sel.count
        }
        selectedItem={
          selectedBranchesToDelete.length === 1
            ? selectedBranchesToDelete[0]
            : selectedItemData
        }
        itemLabel="branch_name"
        onConfirm={handleDeleteConfirm}
      />

      {/* Head Office Delete Warning Dialog */}
      <AlertDialog
        open={showHeadOfficeDeleteWarning}
        onOpenChange={(open: boolean) => { setShowHeadOfficeDeleteWarning(open); if (!open) { sel.clear(); } }}
      >
        <AlertDialogContent onEscapeKeyDown={(e) => e.preventDefault()}>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Warning: Deleting Head Office Branch
            </AlertDialogTitle>

            <AlertDialogDescription className="space-y-2 text-sm text-main">
              <p>
                You are deleting the organization's Head Office branch
                {deletingHeadOffice?.branch_name
                  ? ` ("${deletingHeadOffice.branch_name}")`
                  : ""}
                .
              </p>
              <p className="font-semibold text-foreground">
                After deleting this branch, you will have to make another branch
                as the Head Office branch.
              </p>
              <p className="text-xs text-main">
                Are you sure you want to proceed with deleting this branch?
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <CancelActionButton dialogCancel
              onClick={handleCancelHeadOfficeDelete}
              className="!bg-background hover:!bg-muted !border-border !text-foreground gap-2 flex items-center"
            >
              {null}
              Cancel
            </CancelActionButton>
            <AlertDialogAction
              onClick={async () => {
                setShowHeadOfficeDeleteWarning(false);
                await handleDeleteConfirm();
              }}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Proceed with Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ActionBlockedDialog
        open={cantDeleteDialog}
        setOpen={(open: boolean) => {
          setCantDeleteDialog(open);
          if (!open) {
            sel.clear();
          }
        }}
        itemName="Branch"
        instructions={[
          "To delete this branch, first move the records that use it to a different branch.",
          "Once it is no longer in use, deletion will be allowed.",
        ]}
      />

      <ConfirmDeactivateDialog
        open={showDisableBranchDialog}
        setOpen={(open: boolean) => {
          setShowDisableBranchDialog(open);
          if (!open) setConfirmBranchItem(null);
          if (!open) { sel.clear(); }
        }}
        itemName="Branch"
        selectedCount={confirmBranchItem ? 1 : sel.count}
        selectedItem={confirmBranchItem ?? selectedItemData}
        itemLabel="branch_name"
        onConfirm={() => handleDeactivate(branchesToDeactivate)}
      />

      <BranchAddEditView
        open={dialog}
        onOpenChange={setDialog}
        branchId={branchId}
        view={view}
        refreshList={refreshList}
        setRestrictionRefreshKey={setRestrictionRefreshKey}
        refreshList2={refreshList2}
      />

      <ConfirmDeactivateDialog
        open={cannotDeactivateDialog}
        setOpen={(open: boolean) => {
          if (!open) setShowCannotDeactivateDialog(false);
          if (!open) { sel.clear(); }
        }}
        itemName="Branch"
        selectedCount={failedDeactivateItems.length || 1}
        selectedItem={failedDeactivateItems.length === 1 ? failedDeactivateItems[0] : undefined}
        itemLabel="name"
        state="blocked"
        restrictionReasons={failedDeactivateItems.map((f: any) => `${f.name}: ${f.message}`)}
        onConfirm={() => undefined}
      />

      <ReusableImportModel
        open={showImportDialog}
        onOpenChange={setShowImportDialog}
        title="Import Branches"
        description="Ensure your file matches the template format."
        downloadTemplate={handleDownloadTemplate}
        headers={headers}
        parseRowsToPayload={parseRowsToPayload}
        previewColumns={previewColumns}
        uploadUrl="/organizational-profile/import-excle-for-branches"
        onSuccess={refreshList}
        headerRowNumber={7}
        warningMessage={"Here You Can Create Simple Branch without Occupency type"}
      />
    </>
  );
};

export default BranchTab;
