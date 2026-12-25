import { CancelActionButton } from "@/app/(common)/(components)/(models)/buttons";
import {
  ActionBlockedDialog,
  ConfirmDeactivateDialog,
  ConfirmDeleteDialog,
} from "@/app/(common)/(components)/(models)/modals";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/(common)/(components)/(models)/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/(common)/(components)/(models)/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/(common)/(components)/(models)/dropdown-menu";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { TableCell } from "@/app/(common)/(components)/(models)/table";
import { Textarea } from "@/app/(common)/(components)/(models)/textarea";
import { RoutePermissionGuard } from "@/app/permissions/RoutePermissionGuard";
import {
  hasDeleteAccess,
  hasEditAccess,
  hasToggleAccess,
  hasViewAccess,
} from "@/shared/utils/permissionChecks";
import {
  Ban,
  Building,
  Edit,
  Eye,
  MoreVertical,
  Save,
  Search,
  Shield,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ShadCNSelect } from "@/app/(common)/(components)/(models)/dropdowns";
import { useCount } from "@/app/(modules)/contexts/CountContext";
import { fetchOrganizationUsers } from "@/services/userDetailsApi";
import {
  deleteDepartment,
  disableDepartment,
  editDepartment,
  enableDepartment,
  fetchDepartments,
} from "@/services/departmentApi";
import { useFormatters } from "@/app/(common)/org-settings/OrgSettingsContext";
import { isDepartmentInUse } from "../utils";
import { RequiredMark } from "@/app/(common)/(components)/(models)/inputs";
import Loader from "@/app/(common)/(components)/(models)/Loader";
// Department interface
interface Department {
  id: string;
  name: string;
  description: string;
  manager: string;
  managerId: string;
  employees: number;
  designationCount?: number;
  status: "Active" | "Inactive";
  createdAt: string;
  designations: string[];
}

type Props = {
  departmentData: any;
  highlightedDepartment: Department | null;
  setHighlightedDepartment: (dept: Department) => void;
  onDepartmentUpdated: () => void;
  setRefresh: (refresh: boolean) => void;
  open: boolean;
  refresh: boolean;
  setOpen: (open: boolean) => void;
};


function Departments({
  departmentData,
  highlightedDepartment,
  refresh,
  setRefresh,
  setHighlightedDepartment,
  onDepartmentUpdated,
  open,
  setOpen,
}: Props) {


  const { formatDate, formatTime, formatDateTime, formatCurrency, settings } =
    useFormatters();


  const { decrement } = useCount();

  // -----------------------------------
  // Department States
  // -----------------------------------
  const [departments, setDepartments] = useState<Department[]>([]);
  const [publicDepartments, setPublicDepartments] = useState<Department[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  // Search
  const [departmentSearch, setDepartmentSearch] = useState("");

  // Selected Department (edit / delete / disable)
  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);
  const [editingDepartmentId, setEditingDepartmentId] = useState<number | null>(
    null
  );

  // Dialog States
  const [showAddDepartmentDialog, setShowAddDepartmentDialog] = useState(false);
  const [showEditDepartmentDialog, setShowEditDepartmentDialog] =
    useState(false);
  const [showDeleteDepartmentDialog, setShowDeleteDepartmentDialog] =
    useState<any>(false);
  const [showDisableDepartmentDialog, setShowDisableDepartmentDialog] =
    useState(false);
  const [showDepartmentDetailsDialog, setShowDepartmentDetailsDialog] =
    useState(false);
  const [showAddDesignationDialog, setShowAddDesignationDialog] =
    useState(false);

  // Delete confirmation
  const [departmentDeleteConfirmText, setDepartmentDeleteConfirmText] =
    useState("");

  const [cantDeleteDialog, setCantDeleteDialog] = useState(false);
  const [cantDisableDialog, setCantDisableDialog] = useState(false);

  // -----------------------------------
  // Department Form
  // -----------------------------------
  const [departmentForm, setDepartmentForm] = useState<any>({
    name: "",
    description: "",
    managerId: "",
    selectedDepartments: [], // used for ADD only
  });

  const [isLoadingList, setIsLoadingList] = useState(true);

  // -----------------------------------
  // Load Departments
  // -----------------------------------
  const loadDepartments = async (search = "") => {
    try {
      const data = await fetchDepartments(search);
      setDepartments(data);
      setRefresh(false);
    } catch (err) {
      console.error("Failed to fetch departments:", err);
    } finally {
      setIsLoadingList(false);
    }
  };

  // Trigger search on typing
  useEffect(() => {
    loadDepartments(departmentSearch);
  }, [departmentSearch, refresh]);

  const handleSearchDepartment = (value: string) => {
    setDepartmentSearch(value);
  };

  // -----------------------------------
  // Add Department Dialog Open
  // -----------------------------------

  // -----------------------------------
  // Add Department
  // -----------------------------------

  // -----------------------------------
  // Edit Department Click
  // -----------------------------------
  const handleEditDepartmentClick = async (dept: any) => {
    if (allUsers.length === 0) {
      const { allUsers } = await fetchOrganizationUsers();
      setAllUsers(allUsers);
    }

    setSelectedDepartment(dept);
    setEditingDepartmentId(Number(dept.id));
    setShowEditDepartmentDialog(true);

    setDepartmentForm({
      name: dept.name,
      description: dept.description,
      managerId: dept.managerId ? String(dept.managerId) : "",
    });
  };

  // -----------------------------------
  // Edit Department
  // -----------------------------------
  const handleEditDepartment = async () => {
    try {
      if (!departmentForm.name ) {
        toast.error("Please enter department name.");
        return;
      }

      const payload = {
        departmentName: departmentForm.name,
        dept_description: departmentForm.description,
        departmentHeadId: departmentForm.managerId || undefined,
      };

      const response = await editDepartment(editingDepartmentId as number, payload);

      if (response.success) {
        toast.success("Department Updated Successfully");
        loadDepartments(departmentSearch);
        setShowEditDepartmentDialog(false);
        onDepartmentUpdated?.();
      } else {
        toast.error(response.message || "Failed to update department");
      }
    // after
} catch (error: any) {
  console.error("Edit error:", error);

  // NestJS puts the text in `message` (string, or string[] for validation errors).
  const apiMessage =
    error?.response?.data?.message ?? // axios
    error?.data?.message ??           // some fetch wrappers
    error?.message;                   // plain Error

  toast.error(
    Array.isArray(apiMessage)
      ? apiMessage.join(", ")
      : apiMessage || "Something went wrong while updating department"
  );
}
  };

  // -----------------------------------
  // Delete Department
  // -----------------------------------
  const handleDeleteDepartment = async () => {
    if (!selectedDepartment) return;

    try {
      await deleteDepartment(Number(selectedDepartment.id));
      decrement("departments");
      toast.success(`Department "${selectedDepartment.name}" deleted.`);
      loadDepartments(departmentSearch);
      onDepartmentUpdated?.();
      setShowDeleteDepartmentDialog(false);
      setSelectedDepartment(null);
      setDepartmentDeleteConfirmText("");
    } catch (err) {
      toast.error("Failed to delete department");
    }
  };

  // -----------------------------------
  // Disable Department
  // -----------------------------------
  const handleDisableDepartment = async () => {
    if (!selectedDepartment) return;

    try {
      const response = await disableDepartment(Number(selectedDepartment.id));

      if (response.status === 200) {
        toast.success(
          `Department "${selectedDepartment.name}" marked as Inactive..`
        );
        loadDepartments(departmentSearch);
        onDepartmentUpdated?.();
      }

      setShowDisableDepartmentDialog(false);
      setSelectedDepartment(null);
    } catch (err) {
      toast.error("Error disabling department");
    }
  };

  // -----------------------------------
  // Enable Department
  // -----------------------------------
  const handleEnableDepartment = async (dept: any) => {
    try {
      const response = await enableDepartment(Number(dept.id));

      if (response.status === 200) {
        toast.success(`Department "${dept.name}" marked as active.`);
        loadDepartments(departmentSearch);
        onDepartmentUpdated?.();
      }
      setSelectedDepartment(null);
    } catch (err) {
      toast.error("Error enabling department");
    }
  };

  return (
    <>
      <RoutePermissionGuard
        moduleName="Organization Setting"
        submoduleName="Department"
      >
        <Card className="border border-border rounded-lg">
          <CardHeader
            className="bg-gradient-to-r 
 from-blue-500/10 to-blue-500/5 
 dark:from-blue-900/30 dark:to-blue-800/20
 border-b border-border/60 
 rounded-t-[10px] rounded-b-none"
          >
            <CardTitle
              className="text-lg font-semibold 
 text-main 
 flex items-center gap-2"
            >
              <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <Building className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              Departments
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-3 max-h-96 overflow-y-auto mb-6">
              {(departments.length > 0 || searchTerm) && (
                <div className="flex-1">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search Department by Department Name..."
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        handleSearchDepartment(e.target.value);
                      }}
                      className="pl-10 h-10 border border-border focus:border-primary focus:ring-primary"
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {isLoadingList ? (
                <Loader className="h-[40vh]" />
              ) : departments.length === 0 ? (
                <div className="text-center text-sm text-sub py-4">
                  No departments available.
                </div>
              ) : (
                departments?.map((dept: any) => (
                  <div
                    key={dept.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-all duration-200 ${selectedDepartment?.id === dept.id
                      ? "border-blue-500/60 bg-blue-500/10 shadow-md"
                      : "border-border hover:border-blue-500/40 hover:bg-blue-500/5"
                      }`}
                    onClick={() => {
                      const isAlreadySelected =
                        selectedDepartment?.id === dept.id;

                      setSelectedDepartment(isAlreadySelected ? null : dept);
                      setHighlightedDepartment(isAlreadySelected ? null : dept);
                    }}
                  >
                    <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-semibold text-foreground">
                            {dept.name}
                          </h4>

                          <Badge
                            className={`${dept.statusCode === 0
                              ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-700"
                              : "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-300 dark:border-green-700"
                              }`}
                          >
                            {dept.statusCode === 0 ? "Inactive" : "Active"}
                          </Badge>
                        </div>

                        <p className="text-sm text-foreground">
                          {dept.description}
                        </p>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {dept.employees} employees
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {dept.designationCount} designations
                          </Badge>
                        </div>
                      </div>

                      <TableCell className="text-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            {hasViewAccess(
                              "Organization Setting",
                              "Department"
                            ) && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedDepartment(dept);
                                    setShowDepartmentDetailsDialog(true);
                                  }}
                                >
                                  <Eye className="h-4 w-4 mr-2" />
                                  View
                                </DropdownMenuItem>
                              )}

                            {hasEditAccess(
                              "Organization Setting",
                              "Department"
                            ) && (
                                <>
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEditDepartmentClick(dept);
                                    }}
                                  >
                                    <Edit className="h-4 w-4 mr-2" />
                                    Edit
                                  </DropdownMenuItem>
                                </>
                              )}

                            {(hasToggleAccess(
                              "Organization Setting",
                              "Department"
                            ) ||
                              hasDeleteAccess(
                                "Organization Setting",
                                "Department"
                              )) && <DropdownMenuSeparator />}
                            {dept.statusCode === 0
                              ? hasToggleAccess(
                                "Organization Setting",
                                "Department"
                              ) && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEnableDepartment(dept);
                                  }}
                                  className="text-green-600 dark:text-green-400"
                                >
                                  <Shield className="h-4 w-4 mr-2" />
                                  Mark as Active
                                </DropdownMenuItem>
                              )
                              : hasToggleAccess(
                                "Organization Setting",
                                "Department"
                              ) && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedDepartment(dept);

                                    if (
                                      isDepartmentInUse(dept)
                                    ) {
                                      setCantDisableDialog(true);
                                    } else {
                                      setShowDisableDepartmentDialog(true);
                                    }
                                  }}
                                  className="text-orange-600 dark:text-orange-400"
                                >
                                  <Ban className="h-4 w-4 mr-2" />
                                  Mark as Inactive
                                </DropdownMenuItem>
                              )}

                            {hasDeleteAccess(
                              "Organization Setting",
                              "Department"
                            ) && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedDepartment(dept);

                                    if (isDepartmentInUse(dept)) {
                                      setCantDeleteDialog(true);
                                    } else {
                                      setShowDeleteDepartmentDialog(dept);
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
                      </TableCell>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </RoutePermissionGuard>

      <Dialog
        open={showDepartmentDetailsDialog}
        onOpenChange={setShowDepartmentDetailsDialog}
      >
        <DialogContent
          onInteractOutside={(event) => event.preventDefault()}
          className="max-w-4xl"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Department Details
            </DialogTitle>
            <DialogDescription>
              View detailed information about the selected department
            </DialogDescription>
          </DialogHeader>

          {selectedDepartment && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-main border-b pb-2">
                    Basic Information
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-sub">
                        Department Name
                      </Label>
                      <p className="font-medium">{selectedDepartment.name}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-sub">Description</Label>
                      <p className="text-gray-700 dark:text-gray-300">
                        {selectedDepartment.description || "-"}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-sub">Manager</Label>
                      <p className="font-medium">
                        {selectedDepartment.manager || "-"}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-sub">Status</Label>
                      <Badge className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
                        {selectedDepartment.status || "-"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-main border-b pb-2">
                    Statistics
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-sub">
                        Total Employees
                      </Label>
                      <p className="font-medium">
                        {selectedDepartment.employees}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-sub">Designations</Label>
                      <p className="font-medium">
                        {selectedDepartment.designationCount}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-sub">Created Date</Label>
                      <p className="font-medium">
                       
                         {formatDate(selectedDepartment?.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              className="gap-2 bg-background hover:bg-muted"
              onClick={() => setShowDepartmentDetailsDialog(false)}
            >
              Close
            </Button>
            {selectedDepartment &&
              hasEditAccess("Organization Setting", "Department") && (
                <Button
                  onClick={() => {
                    setShowDepartmentDetailsDialog(false);
                    setShowEditDepartmentDialog(true);
                    handleEditDepartmentClick(selectedDepartment);
                  }}
                  className="bg-primary hover:bg-primary/90"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Department
                </Button>
              )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Department Dialog */}
      <Dialog
        open={showEditDepartmentDialog}
        onOpenChange={setShowEditDepartmentDialog}
      >
        <DialogContent
          onInteractOutside={(event) => event.preventDefault()}
          className="max-w-2xl"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5" />
              Edit Department
            </DialogTitle>
            <DialogDescription>Update department information</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="editDeptName">
                Department Name <RequiredMark />
              </Label>
              <Input
                id="editDeptName"
                value={departmentForm.name}
                onChange={(e) =>
                  setDepartmentForm((prev: any) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                placeholder="Enter department name"
                className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="editDeptDescription">
                Description 
              </Label>
              <Textarea
                id="editDeptDescription"
                value={departmentForm.description}
                onChange={(e) =>
                  setDepartmentForm((prev: any) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Enter department description"
                className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="editDeptManager">Department Manager</Label>
              <ShadCNSelect
                value={
                  allUsers?.length
                    ? allUsers
                      .map((u) => ({
                        value: String(u.user_id), // use string to match select logic
                        label: `${u.first_name} ${u.last_name}${u.user_role?.role_name
                          ? ` - ${u.user_role.role_name}`
                          : ""
                          }`,
                      }))
                      .find(
                        (opt) =>
                          opt.value === String(departmentForm.managerId)
                      ) || null
                    : null
                }
                onChange={(option: any) =>
                  setDepartmentForm((prev: any) => ({
                    ...prev,
                    managerId: option ? Number(option.value) : null, // convert back to number
                  }))
                }
                options={
                  allUsers?.map((u) => ({
                    value: String(u.user_id), // use string
                    label: `${u.first_name} ${u.last_name}${u.user_role?.role_name
                      ? ` - ${u.user_role.role_name}`
                      : ""
                      }`,
                  })) || []
                }
                placeholder="Select department manager"
                className="border-2 border-border focus:border-emerald-500 rounded-xl"
                creatable={false}
                showClearOption
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <CancelActionButton
              variant="outline"
              onClick={() => setShowEditDepartmentDialog(false)}
              className="gap-2 bg-background hover:bg-muted"
            >
              {null}
              Cancel
            </CancelActionButton>
            <Button
              onClick={handleEditDepartment}
              className="bg-primary hover:bg-primary/90"
            >
              <Save className="h-4 w-4 mr-2" />
              Update Department
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={showDeleteDepartmentDialog}
        setOpen={(open) => {
          setShowDeleteDepartmentDialog(open);
          if (!open) setDepartmentDeleteConfirmText("");
        }}
        itemName="Department"
        selectedCount={1}
        selectedItem={selectedDepartment}
        itemLabel="name"
        warningLines={[
          "This action cannot be undone",
          "All linked designations will be affected",
          "Employee assignments may be impacted",
        ]}
        confirmLabel="Yes, Delete Department"
        onConfirm={handleDeleteDepartment}
      />

      <ConfirmDeactivateDialog
        open={showDisableDepartmentDialog}
        setOpen={setShowDisableDepartmentDialog}
        itemName="Department"
        selectedCount={1}
        selectedItem={selectedDepartment}
        itemLabel="name"
        warningLines={[
          "Temporarily deactivate the department",
          "Prevent new assignments to this department",
          "Keep all historical data intact",
          "Can be re-enabled later if needed",
        ]}
        confirmLabel="Yes, Inactive Department"
        onConfirm={handleDisableDepartment}
      />

      <ActionBlockedDialog
        open={cantDeleteDialog}
        setOpen={setCantDeleteDialog}
        itemName="Department"
        description="This department cannot be deleted because it has designations / employees under it."
        instructions={[
          "Please remove all designations under this department.",
          "Change department of employees under this department.",
          "Only then deletion will be allowed.",
        ]}
        confirmText="Okay"
      />

      <ConfirmDeactivateDialog
        open={cantDisableDialog}
        setOpen={setCantDisableDialog}
        itemName="Department"
        selectedCount={1}
        selectedItem={selectedDepartment}
        itemLabel="name"
        state="blocked"
        statusMessage="Remove or move these before this department can be marked as inactive."
        restrictionReasons={[
          ...(selectedDepartment?.designationCount
            ? [`${selectedDepartment.designationCount} designation(s) under this department`]
            : []),
          ...(selectedDepartment?.employees
            ? [`${selectedDepartment.employees} employee(s) in this department`]
            : []),
        ]}
        onConfirm={() => undefined}
      />
    </>
  );
}

export default Departments;
