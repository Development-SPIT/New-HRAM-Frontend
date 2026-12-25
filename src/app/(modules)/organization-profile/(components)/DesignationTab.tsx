import { ActiveStatusBadge } from "@/app/(common)/(components)/(models)/badges";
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
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { TableCell } from "@/app/(common)/(components)/(models)/table";
import {
  Award,
  Ban,
  Edit,
  Eye,
  MoreVertical,
  Save,
  Search,
  Shield,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  deleteDesignation,
  disableDesignation,
  enableDesignation,
  updateDesignation,
} from "@/services/designationApi";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/(common)/(components)/(models)/dropdown-menu";
import {
  hasDeleteAccess,
  hasEditAccess,
  hasToggleAccess,
  hasViewAccess,
} from "@/shared/utils/permissionChecks";
import { ShadCNSelect } from "@/app/(common)/(components)/(models)/dropdowns";
import { useFormatters } from "@/app/(common)/org-settings/OrgSettingsContext";
import { isDesignationInUse } from "../utils";
import { Field } from "@/app/(common)/(components)/(models)/inputs";
interface Department {
  id: string;
  name: string;
  description: string;
  manager: string;
  managerId: string;
  employees: number;
  designations: string[]; // Array of designation IDs
  status: "Active" | "Inactive";
  created_at: string;
}

// Designation interface
interface Designation {
  id: string;
  title: string;
  description: string;
  departmentId: number;
  parentDepartmentName: string;
  employees: number;
  is_active: "Active" | "Inactive";
  status?: number; // raw is_active flag from the API: 1 active, 0 inactive
  created_at: string;
}

type Props = {
  highlightedDesignations: Designation | null;
  setHighlightedDesignations: (designation: Designation) => void;
  highlightedDepartment: Department | null;
  designations: any | any[];
  departments: any | any[];
  departmentOption: any | any[];
  onDesignationUpdated: () => void;
};


function Designations({
  departments,
  setHighlightedDesignations,
  highlightedDepartment,
  designations,
  highlightedDesignations,
  onDesignationUpdated,
  departmentOption,
}: Props) {


  const { formatDate, formatTime, formatDateTime, formatCurrency, settings } =
    useFormatters();


  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);

  const [showDeleteDesignationDialog, setShowDeleteDesignationDialog] =
    useState(false);
  const [showDisableDesignationDialog, setShowDisableDesignationDialog] =
    useState(false);
  const [designationDeleteConfirmText, setDesignationDeleteConfirmText] =
    useState("");
  const [designationSearch, setDesignationSearch] = useState("");
  const [cantDeleteDialog, setCantDeleteDialog] = useState(false);
  const [cantDisableDialog, setCantDisableDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const filteredDesignations = useMemo(() => {
    let list: any[] = [];

    if (highlightedDepartment) {
      if (highlightedDepartment.designations?.length) {
        list = highlightedDepartment.designations.map((d: any) => ({
          id: d.designation_id,
          title: d.designation_name,
          description: d.desg_description,
          employees: d.employee_count,
        canDelete: (d as any).can_delete,
          created_at: d.created_at,
          updated_at: d.updated_at,
          departmentId: d.parent_department,
          parentDepartmentName: d.parent_department_name,
          status: d.is_active,
        }));
      }
    } else {
      list = designations.map((d: any) => ({
        id: d.id,
        title: d.title,
        description: d.description,
        employees: d.employees,
        canDelete: d.canDelete,
        departmentId: d.departmentId,
        parentDepartmentName: d.parentDepartmentName,
        created_at: d.created_at,
        status: d.status,
      }));
    }

    // 🔍 Search only by designation name (title)
    if (designationSearch.trim()) {
      list = list.filter((d) =>
        d.title.toLowerCase().includes(designationSearch.toLowerCase())
      );
    }

    return list;
  }, [highlightedDepartment, designations, designationSearch]);

  // Department & Designation management states

  const [selectedDesignation, setSelectedDesignation] =
    useState<Designation | null>(null);

  const [showEditDesignationDialog, setShowEditDesignationDialog] =
    useState(false);
  const [showDesignationDetailsDialog, setShowDesignationDetailsDialog] =
    useState(false);

  const [designationForm, setDesignationForm] = useState<any>({
    title: "",
    description: "",
    departmentId: "",
  });

  const [editingDesignationId, setEditingDesignationId] = useState<
    number | null
  >(null);
  const handleEditDesignation = async () => {
    if (!editingDesignationId || !designationForm.title.trim()) {
      toast.error("Designation title is required");
      return;
    }

    try {
      await updateDesignation(
        editingDesignationId,
        designationForm.title,
        Number(designationForm.departmentId),
        designationForm.description
      );

      toast.success("Designation Updated Successfully");
      setShowEditDesignationDialog(false);
      setEditingDesignationId(null);

      if (onDesignationUpdated) {
        onDesignationUpdated();
      }
      // Optional: trigger refetch here
    } catch (error) {
      console.error("Update failed:", error);
      toast.error("Failed to update designation");
    }
  };

  const handleDeleteDesignation = async () => {
    if (!selectedDesignation) return;

    try {

      // Call API
      const response = await deleteDesignation(Number(selectedDesignation.id));

      if (response.status === 200) {
        toast.success(
          `Designation ${selectedDesignation.title} Deleted Successfully`
        );

        onDesignationUpdated();
      } else {
        toast.error("Failed to delete designation");
      }
    } catch (error: any) {
      toast.error("Error deleting designation");
    } finally {
      setShowDeleteDesignationDialog(false);
      setSelectedDesignation(null);
      setDesignationDeleteConfirmText("");
    }
  };

  // -----------------------------------
  // Disable Designation
  // -----------------------------------
  const handleDisableDesignation = async () => {
    if (!selectedDesignation) return;

    try {
      const response = await disableDesignation(Number(selectedDesignation.id));

      if (response.status === 200) {
        toast.success(
          `Designation "${selectedDesignation.title}" marked as Inactive.`
        );
        onDesignationUpdated?.();
      } else {
        toast.error(response.message || "Failed to disable designation.");
      }
    } catch (error: any) {
      console.error("Error disabling designation:", error);
      toast.error(error?.message || "Error disabling designation.");
    } finally {
      setShowDisableDesignationDialog(false);
      setSelectedDesignation(null);
    }
  };

  // -----------------------------------
  // Enable Designation
  // -----------------------------------
  const handleEnableDesignation = async (designation: any) => {
    if (!designation) return;

    try {
      const response = await enableDesignation(Number(designation.id));

      if (response.status === 200) {
        toast.success(`Designation "${designation.title}" marked as Active.`);
        onDesignationUpdated?.();
      } else {
        toast.error(response.message || "Failed to enable designation.");
      }
    } catch (error: any) {
      console.error("Error enabling designation:", error);
      toast.error(error?.message || "Error enabling designation.");
    } finally {
      setSelectedDesignation(null);
    }
  };

  return (
    <>
      <Card className="border border-border">
        <CardHeader
          className="bg-gradient-to-r 
 from-purple-500/10 to-purple-500/5 
 dark:from-purple-900/30 dark:to-purple-800/20
 border-b border-border/60 
 rounded-t-[10px] rounded-b-none"
        >
          <CardTitle
            className="text-lg font-semibold 
 text-main 
 flex items-center gap-2"
          >
            {/* ICON */}
            <div className="w-8 h-8 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Award className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            </div>
            Designations
            {/* BADGE */}
            {selectedDepartment && (
              <Badge
                className="ml-2 
 bg-purple-100 
 dark:bg-purple-900/30 
 text-purple-700 
 dark:text-purple-300 
 border border-purple-200 
 dark:border-purple-800"
              >
                {selectedDepartment.name}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="space-y-3 max-h-96 overflow-y-auto mb-6">
            {(filteredDesignations.length > 0 || designationSearch) && (
              <div className="flex-1">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search Designation by Name..."
                    value={designationSearch}
                    onChange={(e) => setDesignationSearch(e.target.value)}
                    className="pl-10 h-10 border border-border focus:border-primary focus:ring-primary"
                  />
                </div>
              </div>
            )}
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredDesignations.length === 0 ? (
              highlightedDepartment ? (
                <div className="text-center text-sm text-sub py-4">
                  No designations linked to this department.
                </div>
              ) : (
                <div className="text-center text-sm text-sub py-4">
                  No designations available.
                </div>
              )
            ) : (
              filteredDesignations.map((designation) => (
                <div
                  key={designation.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-all duration-200 ${selectedDesignation?.id === designation.id
                    ? "border-purple-500/60 bg-purple-500/10 shadow-md"
                    : "border-border hover:border-purple-500/40 hover:bg-purple-500/5"
                    }`}
                  onClick={() => {
                    setHighlightedDesignations(designation);
                    setSelectedDesignation(designation);
                  }}
                >
                  <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-main flex items-center gap-3">
                        {designation.title}
                        <Badge
                          className={`${Number(designation.status) === 0
                            ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-700"
                            : "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-300 dark:border-green-700"
                            }`}
                        >
                          {Number(designation.status) === 0
                            ? "Inactive"
                            : "Active"}
                        </Badge>
                      </h4>

                      <p className="text-sm text-sub">
                        {designation.description}
                      </p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline" className="text-xs">
                          {designation.employees} employees
                        </Badge>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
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
                              "Designation"
                            ) && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedDesignation(designation);
                                    setShowDesignationDetailsDialog(true);
                                  }}
                                >
                                  <Eye className="h-4 w-4 mr-2" />
                                  View
                                </DropdownMenuItem>
                              )}
                            {hasEditAccess(
                              "Organization Setting",
                              "Designation"
                            ) && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedDesignation(designation);
                                    setDesignationForm({
                                      title: designation.title,
                                      description: designation.description,
                                      departmentId:
                                        designation.departmentId || null,
                                    });
                                    setShowEditDesignationDialog(true);
                                    setEditingDesignationId(
                                      Number(designation.id)
                                    );
                                  }}
                                >
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit
                                </DropdownMenuItem>
                              )}

                            {(hasToggleAccess(
                              "Organization Setting",
                              "Designation"
                            ) ||
                              hasDeleteAccess(
                                "Organization Setting",
                                "Designation"
                              )) && <DropdownMenuSeparator />}
                            {Number(designation.status) === 0
                              ? hasToggleAccess(
                                "Organization Setting",
                                "Designation"
                              ) && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEnableDesignation(designation);
                                  }}
                                  className="text-green-600 dark:text-green-400"
                                >
                                  <Shield className="h-4 w-4 mr-2" />
                                  Mark as Active
                                </DropdownMenuItem>
                              )
                              : hasToggleAccess(
                                "Organization Setting",
                                "Designation"
                              ) && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedDesignation(designation);

                                    if (isDesignationInUse(designation)) {
                                      setCantDisableDialog(true);
                                    } else {
                                      setShowDisableDesignationDialog(true);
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
                              "Designation"
                            ) && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedDesignation(designation);
                                    if (isDesignationInUse(designation)) {
                                      setCantDeleteDialog(true);
                                    } else {
                                      setShowDeleteDesignationDialog(true);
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
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Designation Details Dialog */}
      <Dialog
        open={showDesignationDetailsDialog}
        onOpenChange={setShowDesignationDetailsDialog}
      >
        <DialogContent
          onInteractOutside={(event) => event.preventDefault()}
          className="max-w-3xl"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Designation Details
            </DialogTitle>
            <DialogDescription>
              View detailed information about the selected designation
            </DialogDescription>
          </DialogHeader>

          {selectedDesignation && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-main border-b pb-2">
                    Basic Information
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-sub">
                        Designation Title
                      </Label>
                      <p className="font-medium">{selectedDesignation.title}</p>
                    </div>

                    <div>
                      <Label className="text-sm text-sub">Department</Label>
                      <p className="font-medium">
                        {selectedDesignation.parentDepartmentName || "-"}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-sub">Status</Label>
                      <ActiveStatusBadge isActive={Number(selectedDesignation.status) !== 0} hover={false} />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-main border-b pb-2">
                    Hierarchy & Statistics
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-sub">Employees</Label>
                      <p className="font-medium">
                        {Number(selectedDesignation.employees ?? 0)}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm text-sub">Created Date</Label>
                      <p className="font-medium">
                      

                           {formatDate(selectedDesignation?.created_at)}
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
              onClick={() => setShowDesignationDetailsDialog(false)}
              className="gap-2 bg-background hover:bg-muted"
            >
              Close
            </Button>

            {selectedDesignation &&
              hasEditAccess("Organization Setting", "Designation") && (
                <Button
                  onClick={() => {
                    setDesignationForm({
                      title: selectedDesignation?.title || "",
                      description: selectedDesignation.description,
                      departmentId: selectedDesignation.departmentId,
                    });
                    setEditingDesignationId(Number(selectedDesignation?.id));
                    setShowDesignationDetailsDialog(false);
                    setShowEditDesignationDialog(true);
                  }}
                  className="bg-primary hover:bg-primary/90"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Designation
                </Button>
              )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Designation Dialog */}
      <Dialog
        open={showEditDesignationDialog}
        onOpenChange={setShowEditDesignationDialog}
      >
        <DialogContent
          onInteractOutside={(event) => event.preventDefault()}
          className="max-w-2xl"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5" />
              Edit Designation
            </DialogTitle>
            <DialogDescription>
              Update designation information
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* DESIGNATION TITLE */}
            <Field label="Designation Title" htmlFor="editDesTitle" required>

              <Input
                id="editDesTitle"
                value={designationForm.title}
                onChange={(e) =>
                  setDesignationForm((prev: any) => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
                placeholder="Enter designation title"
                className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </Field>

            {/* DEPARTMENT */}
            <Field label="Department" htmlFor="editDesDepartment" required>

              <ShadCNSelect
                value={
                  designationForm.departmentId
                    ? {
                      value: String(designationForm.departmentId),
                      label:
                        departments?.find(
                          (d: any) =>
                            String(d.id) ===
                            String(designationForm.departmentId)
                        )?.name || "",
                    }
                    : null
                }
                onChange={(option: any) => {
                  setDesignationForm((prev: any) => ({
                    ...prev,
                    departmentId: option ? option.value : "",
                  }));
                }}
                options={
                  departments?.map((dept: any) => ({
                    value: String(dept.id),
                    label: dept.name,
                  })) || []
                }
                placeholder="Select department"
                multi={false} // ✅ explicitly single
                creatable={false} // ✅ no create
                
              />
            </Field>
          </div>

          <DialogFooter className="gap-2">
            <CancelActionButton
              variant="outline"
              className="gap-2 bg-background hover:bg-muted"
              onClick={() => setShowEditDesignationDialog(false)}
            >
              {null}
              Cancel
            </CancelActionButton>
            <Button
              onClick={handleEditDesignation}
              className="bg-primary hover:bg-primary/90"
            >
              <Save className="h-4 w-4 mr-2" />
              Update Designation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Designation Confirmation Dialog */}
      <ConfirmDeleteDialog
        open={showDeleteDesignationDialog}
        setOpen={(open) => {
          setShowDeleteDesignationDialog(open);
          if (!open) setDesignationDeleteConfirmText("");
        }}
        itemName="Designation"
        selectedCount={1}
        selectedItem={selectedDesignation}
        itemLabel="title"
        warningLines={[
          "This action cannot be undone",
          "All employee assignments will be affected",
          "Reporting structure may be impacted",
        ]}
        confirmLabel="Yes, Delete Designation"
        onConfirm={handleDeleteDesignation}
      />

      {/* Disable Designation Confirmation Dialog */}
      <ConfirmDeactivateDialog
        open={showDisableDesignationDialog}
        setOpen={setShowDisableDesignationDialog}
        itemName="Designation"
        selectedCount={1}
        selectedItem={selectedDesignation}
        itemLabel="title"
        warningLines={[
          "Temporarily deactivate the designation",
          "Prevent new assignments to this designation",
          "Keep all historical data intact",
          "Can be re-enabled later if needed",
        ]}
        confirmLabel="Yes, Inactive Designation"
        onConfirm={handleDisableDesignation}
      />

      <ActionBlockedDialog
        open={cantDeleteDialog}
        setOpen={setCantDeleteDialog}
        itemName="Designation"
        description="This designation cannot be deleted because it has employees under it."
        instructions={[
          "Please remove all employees under this designation.",
          "Or change designation of employees under this designation.",
          "Only then deletion will be allowed.",
        ]}
        confirmText="Okay"
      />

      <ConfirmDeactivateDialog
        open={cantDisableDialog}
        setOpen={setCantDisableDialog}
        itemName="Designation"
        selectedCount={1}
        selectedItem={selectedDesignation}
        itemLabel="title"
        state="blocked"
        restrictionReasons={
          selectedDesignation?.employees
            ? [`${selectedDesignation.employees} employee(s) under this designation`]
            : []
        }
        statusMessage="Remove or change the designation of these employees first, then deactivate again."
        onConfirm={() => undefined}
      />
    </>
  );
}

export default Designations;
