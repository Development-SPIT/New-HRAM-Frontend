"use client";

import { CancelActionButton, CreateActionButton } from "@/app/(common)/(components)/(models)/buttons";
import { useEffect, useState } from "react";

import { Activity, Award, Briefcase, Building, Plus } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/app/(common)/(components)/(models)/badge";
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
import { Label } from "@/app/(common)/(components)/(models)/label";
import { Textarea } from "@/app/(common)/(components)/(models)/textarea";
import { RoutePermissionGuard } from "@/app/permissions/RoutePermissionGuard";
import { hasCreateAccess, hasViewAccess } from "@/shared/utils/permissionChecks";
import { ShadCNSelect } from "@/app/(common)/(components)/(models)/dropdowns";
import { useCount } from "@/app/(modules)/contexts/CountContext";
import { fetchOrganizationUsers } from "@/services/userDetailsApi";
import {
  addDepartment,
  fetchDepartments,
  fetchDepartmentsDropdown,
  fetchPublicDepartments,
  getDepartmentNameError,
} from "@/services/departmentApi";
import {
  addDesignations,
  fetchDesignations,
  fetchPublicDesignations,
} from "@/services/designationApi";
import Departments from "./DepartmentTab";
import Designations from "./DesignationTab";
import { hasDepartmentNameLetter, isInvalidDesignationName, sanitizeNameInput } from "../utils";
import { RequiredMark } from "@/app/(common)/(components)/(models)/inputs";
import Loader from "@/app/(common)/(components)/(models)/Loader";
import { notifyLoadError } from "@/app/utils/notifyLoadError";

// Department interface
interface Department {
  id: string;
  name: string;
  description: string;
  manager: string;
  managerId: string;
  employees: number;
  designations: string[]; // Array of designation IDs
  status: "Active" | "Inactive";
  createdAt: string;
}

type DepartmentOption = {
  label: string;
  value: string;
};
// Designation interface
interface Designation {
  id: string;
  title: string;
  description: string;
  level: number;
  departmentId: string;
  employees: number;
  reportsTo?: string;
  status: "Active" | "Inactive";
  createdAt: string;
}

function DeginationAndDepartment() {

  const { increment } = useCount();

  const [highlightedDepartment, setHighlightedDepartment] =
    useState<any>(null);
  const [departmentOption, setDepartmentOption] = useState<any[]>([]);

  const mappedDepartments = departmentOption.map((opt) => ({
    id: opt.value,
    name: opt.label,
  }));

  const [highlightedDesignations, setHighlightedDesignations] =
    useState<any>(null);
  const [editingDepartmentId, setEditingDepartmentId] = useState<number | null>(
    null,
  );

  const [showAddDepartmentDialog, setShowAddDepartmentDialog] = useState(false);
  const [refresh, setRefresh] = useState(false);

  const [deptInput, setDeptInput] = useState("");

  const [departmentForm, setDepartmentForm] = useState<{
    selectedDepartments: DepartmentOption | null;
    description: string;
    managerId: string;
  }>({
    selectedDepartments: null,
    description: "",
    managerId: "",
  });

  // Department & Designation management states

  const [showAddDesignationDialog, setShowAddDesignationDialog] =
    useState<any>(false);
  const [showEditDesignationDialog, setShowEditDesignationDialog] =
    useState(false);
  const [showDesignationDetailsDialog, setShowDesignationDetailsDialog] =
    useState(false);
  const [showLinkDesignationDialog, setShowLinkDesignationDialog] =
    useState(false);

  useEffect(() => {
    if (!showAddDesignationDialog) return;

    const loadDepartments = async () => {
      const data = await fetchDepartmentsDropdown();
      setDepartmentOption(data);
    };
    loadDepartments();
  }, [showAddDesignationDialog]);

  const [designationForm, setDesignationForm] = useState<any>({
    title: "",
    description: "",
    level: "1",
    departmentId: "",
    reportsTo: "",
  });

  const [departments, setDepartments] = useState<Department[]>([]);
  const [publicDepartments, setPublicDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<any[]>([]);
  const [publicDesignations, setPublicDesignations] = useState<Designation[]>(
    [],
  );
  const [allUsers, setAllUsers] = useState<any[]>([]);


  const [isLoadingHierarchy, setIsLoadingHierarchy] = useState(true);

  const loadDesignations = async () => {
    try {
      const designData = await fetchDesignations();
      setDesignations(designData);
    } catch (err) {
      notifyLoadError(err);
    }
  };

  useEffect(() => {
    loadDesignations();
  }, [open]);

  const loadDepartments = async () => {
    try {
      const deptData = await fetchDepartments("");
      setDepartments(deptData);
    } catch (err) {
      console.error("Failed to fetch departments:", err);
    } finally {
      setIsLoadingHierarchy(false);
    }
  };

  // 🔹 Call loader on mount
  //
  // This was commented out, which is why the "Organizational Hierarchy" card
  // only appeared after adding a designation and vanished on refresh: the card
  // renders from THIS component's `departments` state, and the only other place
  // that populated it was handleAddDesignation(). The left-hand Departments
  // column has its own independent state (department.tsx), so it kept working —
  // which is why the bug looked like it affected the hierarchy alone.
  useEffect(() => {
    loadDepartments();
  }, []);


  const handleAddDepartment = async () => {
    try {
      const selected = departmentForm.selectedDepartments
        ? [departmentForm.selectedDepartments]
        : [];

      if (selected.length === 0) {
        toast.error("Please select or add at least one department.");
        return;
      }

      if (
        selected.some(
          (department) => !hasDepartmentNameLetter(department.label),
        )
      ) {
        toast.error("Department names must contain at least one letter.");
        return;
      }

      const existingDepartmentNames: string[] = [];
      const departmentIds: number[] = [];
      const newDepartmentNames: string[] = [];

      selected.forEach((dept) => {
        const found = publicDepartments.find((d) => d.name === dept.label);

        if (found) {
          departmentIds.push(Number(found.id));
          existingDepartmentNames.push(found.name);
        } else {
          newDepartmentNames.push(dept.label);
        }
      });

      const invalidNewName = newDepartmentNames
        .map((name) => getDepartmentNameError(name))
        .find((message) => message);
      if (invalidNewName) {
        toast.error(invalidNewName);
        return;
      }

      const payload = {
        departmentIds,
        existingDepartmentNames,
        newDepartmentNames,
        departmentHeadId: departmentForm.managerId || undefined,
        dept_description: departmentForm.description,
      };

      const response = await addDepartment(payload);

      if (response.success) {
        increment("departments");

        toast.success("Department Added Successfully", {
          description:
            newDepartmentNames.length > 0
              ? `Added: ${newDepartmentNames.join(", ")}`
              : undefined,
          duration: 4000,
        });

        setRefresh(true);
        setDepartmentForm({
          selectedDepartments: null,
          description: "",
          managerId: "",
        });
        setShowAddDepartmentDialog(false);
      } else {
        toast.error(response.message || "Failed to add department");
      }
    } catch (err: any) {
      console.error("Add department error", err);
      const serverMessage = err?.response?.data?.message;
      toast.error(
        typeof serverMessage === "string"
          ? serverMessage
          : "Something went wrong while adding department",
      );
    }
  };

  const [newDesignationSelected, setNewDesignationSelected] = useState<
    { label: string; value?: string | number }[]
  >([]);

  const handleAddDesignation = async () => {
    if (!designationForm.departmentId) {
      toast.error("Please select a department.");
      return;
    }

    if (!newDesignationSelected || newDesignationSelected.length === 0) {
      toast.error("Please select or add at least one designation.");
      return;
    }

    if (
      newDesignationSelected.some((option) =>
        isInvalidDesignationName(option.label),
      )
    ) {
      toast.error("Designation names can only contain letters and spaces.");
      return;
    }

    try {
      const existingDesignations = newDesignationSelected.filter(
        (opt) => opt.value && !isNaN(Number(opt.value)),
      );
      const newDesignations = newDesignationSelected.filter(
        (opt) => !opt.value || isNaN(Number(opt.value)),
      );

      const payload = {
        existingDesignationNames: existingDesignations?.map((opt) =>
          opt.label.trim(),
        ),
        newDesignationNames: newDesignations?.map((opt) => opt.label.trim()),
        departmentId: Number(designationForm.departmentId),
        desg_description: designationForm.description?.trim() || "",
      };

      const res = await addDesignations(payload);

      // after
      if (res.success) {
        if (res.skipped?.length) {
          // partial success: one toast that names what was added and what was skipped
          toast.warning(res.message);
        } else {
          toast.success("Designations added successfully");
        }

        // Single refresh path — same callback the Designations component uses,
        // so the designation list, the hierarchy card and the Departments column
        // can never drift out of sync depending on which flow made the change.
        await handleDesignationUpdated();

        setNewDesignationSelected([]);
        setDesignationForm({
          departmentId: "",
          description: "",
          title: "",
          level: "1",
          reportsTo: "",
        });
        setShowAddDesignationDialog(false);
      } else {
        toast.info(res.message || "Nothing new was added.");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to add designations");
    }
  };

  const handleAddDepartmentClick = async () => {
    setShowAddDepartmentDialog(true);

    if (allUsers.length === 0) {
      try {
        const { allUsers } = await fetchOrganizationUsers();
        setAllUsers(allUsers);
      } catch (err) {
        console.error("Failed to fetch users:", err);
      }
    }

    if (publicDepartments.length === 0) {
      try {
        const data = await fetchPublicDepartments();
        setPublicDepartments(data);
      } catch (err) {
        console.error("Failed to fetch public departments:", err);
      }
    }
  };

  const departmentId = designationForm.departmentId;

  const department_name = mappedDepartments.find(
    (d) => d.id === departmentId,
  )?.name;

  // ====================== CALLER ======================
  const fetchPublicDesignation = async () => {
    try {
      if (!department_name) return;

      const data = await fetchPublicDesignations(department_name.trim());
      setPublicDesignations(data.transformed);
    } catch (err) {
      console.error("Failed to fetch public designations:", err);
    }
  };

  useEffect(() => {
    fetchPublicDesignation();
  }, [department_name]);

  const handleAddDesignationClick = async () => {
    setShowAddDesignationDialog(true);
    await fetchDepartmentsDropdown();
    await fetchPublicDesignation();
  };

  // The single refresh path after any designation add/edit/delete.
  //
  // The hierarchy card renders dept.designations, so a designation change must
  // refresh the departments payload too — otherwise the card keeps showing the
  // designation list from the previous fetch. setRefresh(true) tells the
  // Departments column (which owns its own state) to reload as well.
  const handleDesignationUpdated = async () => {
    await Promise.all([loadDesignations(), loadDepartments()]);
    setRefresh(true);
  };
  return (
    <>
      <RoutePermissionGuard
        moduleName="Organization Setting"
        submoduleName={
          hasViewAccess("Organization Setting", "Department")
            ? "Department"
            : "Designation"
        }
      >
        <div className="space-y-6 bg-background border-1 rounded-xl text-foreground">
          {/* Department & Designation Management */}
          <Card className="overflow-hidden">
            <CardHeader
              className="flex items-center justify-between 
 bg-gradient-to-r from-emerald-500/10 to-green-500/5 
 border-b border-border/60 
 px-[21px] py-[10px]"
            >
              <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between w-full">
                {/* LEFT */}
                <CardTitle className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                    <Briefcase className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>

                  <div className="leading-tight">
                    <h3 className="text-xl font-bold text-main">
                      Department & Designation Management
                    </h3>
                    <p className="text-sm text-sub">
                      Manage organizational structure and reporting hierarchy
                    </p>
                  </div>
                </CardTitle>

                {/* RIGHT */}
                <div className="max-xl:flex-wrap flex gap-2">
                  {hasCreateAccess("Organization Setting", "Department") && (
                    <CreateActionButton
                      onClick={handleAddDepartmentClick}
                      variant="outline"
                      size="sm"
                      className="h-10 flex items-center gap-2 bg-muted"
                    >
                      <Plus className="h-4 w-4" />
                      Add Department
                    </CreateActionButton>
                  )}

                  {hasCreateAccess("Organization Setting", "Designation") && (
                    <CreateActionButton
                      onClick={handleAddDesignationClick}
                      size="sm"
                      className="h-10 flex items-center gap-2 text-white
 bg-brand-primary"
                    >
                      <Plus className="h-4 w-4" />
                      Add Designation
                    </CreateActionButton>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {/* Quick Stats */}
              {/* Department-Designation Linking Interface */}
              <div
                className={`grid grid-cols-1 gap-6 mb-6 ${
                  hasViewAccess("Organization Setting", "Department") &&
                  hasViewAccess("Organization Setting", "Designation")
                    ? "lg:grid-cols-2"
                    : ""
                }`}
              >
                {" "}
                {/* Departments Column */}
                <div>
                  {hasViewAccess("Organization Setting", "Department") && (
                    <Departments
                      departmentData={departments}
                      highlightedDepartment={highlightedDepartment}
                      setHighlightedDepartment={setHighlightedDepartment}
                      onDepartmentUpdated={loadDepartments}
                      refresh={refresh}
                      setRefresh={setRefresh}
                      open={showAddDepartmentDialog}
                      setOpen={(open) => setShowAddDepartmentDialog(open)}
                    />
                  )}
                </div>
                {/* Designations Column */}
                <div>
                  {hasViewAccess("Organization Setting", "Designation") && (
                    <Designations
                      highlightedDesignations={highlightedDesignations}
                      setHighlightedDesignations={setHighlightedDesignations}
                      highlightedDepartment={highlightedDepartment}
                      designations={designations}
                      departments={departments}
                      onDesignationUpdated={handleDesignationUpdated}
                      departmentOption={departmentOption}
                    />
                  )}
                </div>
              </div>
              {/* Organizational Chart */}

              {hasViewAccess("Organization Setting", "Department") && (
                <Card className="text-foreground border border-border">
                  <CardHeader className="text-foreground">
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="h-5 w-5" />
                      Organizational Hierarchy
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="p-6 text-foreground">
                    <div className="space-y-4">
                      {isLoadingHierarchy && <Loader />}
                      {departments?.map((dept: any) => (
                        <div
                          key={dept.id}
                          className="border border-border rounded-lg p-4"
                        >
                          <div className="max-xl:flex-wrap max-xl:gap-2 text-foreground flex items-center justify-between mb-3">
                            <h4 className="font-semibold text-foreground flex items-center gap-2">
                              <Building className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                              {dept.name}
                            </h4>

                            <Badge variant="outline">
                              {dept.employees} employees
                            </Badge>
                          </div>

                          {/* DESIGNATIONS */}
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {Array.isArray(dept.designations) &&
                              dept.designations.map((designation: any) => (
                                <div
                                  key={designation?.designation_id}
                                  className="bg-background text-foreground p-3 rounded-lg"
                                >
                                  <div className="flex items-center gap-2 mb-2">
                                    <Award className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                    <span className="font-medium">
                                      {designation?.designation_name}
                                    </span>
                                  </div>

                                  <div className="text-sm text-foreground space-y-1">
                                    <div>
                                      Employees: {designation?.employee_count}
                                    </div>
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </div>
      </RoutePermissionGuard>

      {/* Add Department Dialog */}
      <Dialog
        open={showAddDepartmentDialog}
        onOpenChange={(open) => {
          setShowAddDepartmentDialog(open);
          if (!open) {
            setDepartmentForm({
              selectedDepartments: null,
              description: "",
              managerId: "",
            });
            setShowAddDepartmentDialog(false);
          }
        }}
      >
        <DialogContent
          onInteractOutside={(event) => event.preventDefault()}
          className="max-w-2xl"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add New Department
            </DialogTitle>
            <DialogDescription>
              Create a new department for your organization
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="deptName">
                Department Name <RequiredMark />
              </Label>
              <ShadCNSelect
                value={departmentForm.selectedDepartments}
                onChange={(selectedOption) =>
                  setDepartmentForm((prev) => ({
                    ...prev,
                    selectedDepartments: Array.isArray(selectedOption)
                      ? (selectedOption[0] ?? null)
                      : (selectedOption ?? null),
                  }))
                }
                options={publicDepartments?.map((opt) => ({
                  value: opt.id,
                  label: opt.name,
                }))}
                placeholder="Select departments"
                multi={false} // ✅ enable multi-select
                showClearOption
                creatable={true} // ✅ allow creating new options
                sanitizeInput={sanitizeNameInput}
                onCreateOption={(input) => {
                  const name = input.trim();
                  const nameError = getDepartmentNameError(name);
                  if (nameError) {
                    toast.error(nameError);
                    return;
                  }

                  setDepartmentForm((prev) => ({
                    ...prev,
                    selectedDepartments: { label: name, value: name },
                  }));
                }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deptDescription">Description </Label>
              <Textarea
                id="deptDescription"
                value={departmentForm.description}
                onChange={(e) =>
                  setDepartmentForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Enter department description"
                className="h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deptManager">Department Manager</Label>

              <ShadCNSelect
                value={
                  departmentForm.managerId
                    ? allUsers
                        ?.map((u) => ({
                          value: u.user_id,
                          label: `${u.first_name} ${u.last_name} - ${u.user_role?.role_name}`,
                        }))
                        .find((u) => u.value === departmentForm.managerId)
                    : null
                }
                onChange={(option: any) =>
                  setDepartmentForm((prev) => ({
                    ...prev,
                    managerId: option ? option.value : null,
                  }))
                }
                options={allUsers?.map((u) => ({
                  value: u.user_id,
                  label: `${u.first_name} ${u.last_name ?? ""} - ${u.user_role?.role_name}`,
                }))}
                placeholder="Select department manager"
                showClearOption
                creatable={false}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <CancelActionButton
              variant="outline"
              onClick={() => {
                setDepartmentForm({
                  selectedDepartments: null,
                  description: "",
                  managerId: "",
                });
                setShowAddDepartmentDialog(false);
              }}
              className="gap-2 bg-background hover:bg-muted"
            >
              {null}
              Cancel
            </CancelActionButton>

            <CreateActionButton
              onClick={handleAddDepartment}
              className="bg-primary hover:bg-primary/90"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Department
            </CreateActionButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Designation Dialog */}
      <Dialog
        open={showAddDesignationDialog}
        onOpenChange={(open) => {
          setShowAddDesignationDialog(open);
          if (!open) {
            setDesignationForm({
              departmentId: "",
              title: "",
              description: "",
              level: "1",
              reportsTo: "",
            });
            setNewDesignationSelected([]);
            setShowAddDesignationDialog(false);
          }
        }}
      >
        <DialogContent
          onInteractOutside={(event) => event.preventDefault()}
          className="max-w-2xl"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add New Designation
            </DialogTitle>
            <DialogDescription>
              Create a new designation and assign it to a department
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="desDepartment">
                Department <RequiredMark />
              </Label>

              <ShadCNSelect
                className="text-foreground bg-background"
                value={
                  mappedDepartments?.length
                    ? mappedDepartments
                        .map((dept) => ({
                          value: String(dept.id),
                          label: dept.name,
                        }))
                        .find(
                          (opt) =>
                            opt.value === String(designationForm.departmentId),
                        ) || null
                    : null
                }
                onChange={(option: any) => {
                  setDesignationForm((prev: any) => ({
                    ...prev,
                    departmentId: option ? option.value : "",
                  }));

                  // clear designation inputs
                  setNewDesignationSelected([]);
                }}
                options={
                  mappedDepartments?.map((dept) => ({
                    value: String(dept.id),
                    label: dept.name,
                  })) || []
                }
                placeholder="Select department"
                creatable={false}
                showClearOption
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="desTitle">
                Designation Title <RequiredMark />
              </Label>

              <ShadCNSelect
                showClearOption
                className="text-foreground bg-background"
                isDisabled={!designationForm.departmentId}
                multi
                creatable
                sanitizeInput={sanitizeNameInput}
                value={newDesignationSelected}
                onChange={(selectedOptions) => {
                  setNewDesignationSelected((selectedOptions as any) || []);
                }}
                onCreateOption={(input) => {
                  if (isInvalidDesignationName(input)) {
                    toast.error(
                      "Designation names can only contain letters and spaces.",
                    );
                    return;
                  }

                  const exists = newDesignationSelected?.some(
                    (opt: any) =>
                      opt.label.toLowerCase() === input.toLowerCase(),
                  );

                  if (!exists) {
                    setNewDesignationSelected((prev: any[]) => [
                      ...(prev || []),
                      {
                        label: input,
                        value: input,
                        __isNew__: true,
                      },
                    ]);
                  }
                }}
                options={publicDesignations?.map((opt) => ({
                  value: opt.id,
                  label: opt.title,
                }))}
                placeholder="Add or select designations"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <CancelActionButton
              variant="outline"
              onClick={() => {
                setDesignationForm({
                  departmentId: "",
                });
                setNewDesignationSelected([]);
                setShowAddDesignationDialog(false);
              }}
              className="gap-2 bg-background hover:bg-muted"
            >
              {null}
              Cancel
            </CancelActionButton>
            <CreateActionButton
              onClick={handleAddDesignation}
              className="bg-primary hover:bg-primary/90"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Designation
            </CreateActionButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default DeginationAndDepartment;
