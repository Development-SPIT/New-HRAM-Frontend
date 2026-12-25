import {
  actionEnums,
  hasActionPermission,
  hasSpecialPermission,
} from "@/app/utils/permissionUtils";

/**
 * Permission checks for screens. They read the signed-in user's permissions
 * each time they are called, so call them while rendering and do not store
 * the result.
 *
 * `hasViewAccess(module, submodule)` checks one submodule,
 * `hasAnyViewAccess(module, submodules)` passes if any of them is allowed.
 */
type AccessCheck = (module: string, submodule: string) => boolean;
type AnyAccessCheck = (module: string, submodules: string[]) => boolean;

const checkFor =
  (action: actionEnums): AccessCheck =>
  (module, submodule) =>
    hasActionPermission(module, submodule, action);

const anyCheckFor =
  (action: actionEnums): AnyAccessCheck =>
  (module, submodules) =>
    submodules.some((submodule) => hasActionPermission(module, submodule, action));

export const hasViewAccess = checkFor(actionEnums.VIEW);
export const hasCreateAccess = checkFor(actionEnums.ADD);
export const hasEditAccess = checkFor(actionEnums.EDIT);
export const hasDeleteAccess = checkFor(actionEnums.DELETE);
export const hasToggleAccess = checkFor(actionEnums.TOGGLE);
export const hasImportAccess = checkFor(actionEnums.IMPORT);
export const hasExportAccess = checkFor(actionEnums.EXPORT);
export const hasAssignAccess = checkFor(actionEnums.ASSIGN);
export const hasPrintAccess = checkFor(actionEnums.PRINT);

export const hasAnyViewAccess = anyCheckFor(actionEnums.VIEW);
export const hasAnyCreateAccess = anyCheckFor(actionEnums.ADD);
export const hasAnyPrintAccess = anyCheckFor(actionEnums.PRINT);

/** Special permissions, such as "reassign", that sit beside the normal actions. */
export const hasSpecialAccess = (module: string, submodule: string, attrKey: string): boolean =>
  hasSpecialPermission(module, submodule, attrKey);
