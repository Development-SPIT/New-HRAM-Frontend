import { Button } from "@/app/(common)/(components)/(models)/button";
import { Checkbox } from "@/app/(common)/(components)/(models)/checkbox";
import {
  Command,
  CommandItem,
  CommandList,
} from "@/app/(common)/(components)/(models)/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/app/(common)/(components)/(models)/popover";
import { cn } from "@/app/(common)/utils/utils";
import { Check, Plus, Star } from "lucide-react";
import { useMemo, useState } from "react";
import SearchInput from "@/app/(common)/(components)/(models)/SearchInput";

import DropdownLoader from "@/app/(common)/(components)/(models)/DropdownLoader";
interface ShadCNSelectOption {
  value: any;
  label: string;
}

interface ShadCNSelectProps {
  /** Optional: cleans the search text as the user types. Not set = no change. */
  sanitizeInput?: (value: string) => string;
  value?: ShadCNSelectOption | ShadCNSelectOption[] | any;
  onChange?: (
    value: ShadCNSelectOption | ShadCNSelectOption[] | undefined,
  ) => void;
  loading?: boolean;
  options: ShadCNSelectOption[];
  placeholder?: string;
  multi?: boolean;
  creatable?: boolean;
  showAddNew?: boolean;
  addNewLabel?: string;
  onAddNew?: () => void;
  className?: string;
  popoverContentClassName?: string;
  keepOpenAfterSelect?: boolean; // default false
  showClearOption?: boolean;
  filter?: boolean;
  renderOption?: (option: ShadCNSelectOption) => React.ReactNode;
  /** Single select only: custom content for the selected value in the trigger. */
  renderValue?: (option: ShadCNSelectOption) => React.ReactNode;
  isDisabled?: boolean;
  /** Shown when there are no options and nothing is typed (default "No data available"). */
  noOptionsMessage?: string;
  onCreateOption?: (value: string) => void;
  showFavorite?: boolean;
  isFavorite?: (option: any) => boolean;
  onToggleFavorite?: (option: any) => void;
  clearSearchOnClose?: boolean;
}
export const ShadCNSelect = ({
  value = [],
  onChange,
  sanitizeInput,
  loading,
  options,
  placeholder = "Select...",
  multi = false,
  creatable = false,
  showAddNew = false,
  addNewLabel = "Add New",
  onAddNew,
  className,
  popoverContentClassName,
  keepOpenAfterSelect,
  showClearOption,
  filter,
  renderOption,
  renderValue,
  isDisabled = false, // ✅ ADD THIS
  noOptionsMessage,
  onCreateOption,

  showFavorite = false,
  isFavorite,
  onToggleFavorite,
  clearSearchOnClose = false,
}: ShadCNSelectProps) => {
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const isLoading = loading;

  const selectedValues = multi
    ? (value as ShadCNSelectOption[])
    : value
      ? [value as ShadCNSelectOption]
      : [];
 const filteredOptions = useMemo(() => {
  const searchTerm = input.trim().toLowerCase();

  const matched =
    options?.filter((opt) =>
      opt?.label?.trim().toLowerCase().includes(searchTerm)
    ) ?? [];

  if (!showFavorite || !isFavorite) return matched;

  return [...matched].sort(
    (a, b) => (isFavorite(b) ? 1 : 0) - (isFavorite(a) ? 1 : 0)
  );
}, [options, input, showFavorite, isFavorite]);

  const handleSelect = (option: ShadCNSelectOption) => {
    if (isDisabled) return; // ✅ HARD BLOCK

    if (showAddNew && option.value === "__add_new__") {
      onAddNew?.();
      return;
    }

    if (multi) {
      const exists = selectedValues.some((v) => v.value === option.value);
      const newValue = exists
        ? selectedValues.filter((v) => v.value !== option.value)
        : [...selectedValues, option];

      onChange?.(newValue);
    } else {
      onChange?.(option);
      if (!keepOpenAfterSelect) setOpen(false);
    }
  };

  const handleSelectAll = () => {
    if (selectedValues.length === options.length) {
      onChange?.([]);
    } else {
      onChange?.([...options]);
    }
  };

  // 🔥 FIX handleClear (root cause)
  const handleClear = () => {
    onChange?.(multi ? [] : null); // ✅ use null for single (not undefined)
    setInput("");
  };

  const MAX_VISIBLE = 2;
  const visibleChips = selectedValues?.slice(0, MAX_VISIBLE);
  const remainingCount = selectedValues?.length - MAX_VISIBLE;

  // // ======================
  // // Loading
  // // ======================
  // if (loading) {
  //   return <DropdownLoader />;
  // }

  return (
    <>
      <Popover
        open={isDisabled ? false : open} // ✅ force closed
        onOpenChange={(val) => {
          if (!isDisabled) {
            setOpen(val); // ✅ block opening
            if (!val && clearSearchOnClose) setInput("");
          }
        }}
      >
        {" "}
        <PopoverTrigger asChild>
          <Button
            disabled={isDisabled}
            variant="outline"
            className={cn(
              "w-full h-10 justify-between px-3 font-normal text-left",
              "border border-border ",
              "focus:border-primary/50 focus:ring-1 focus:ring-primary/50",
              className,
            )}
          >
            <div className="flex items-center gap-1 flex-1 overflow-hidden min-w-0">
              {multi ? (
                selectedValues?.length > 0 ? (
                  filter ? (
                    <span className="text-xs bg-primary/80 text-white px-3 py-1 rounded-full">
                      {selectedValues?.length === 1
                        ? selectedValues[0].label
                        : `${selectedValues?.length} selected`}
                    </span>
                  ) : (
                    <>
                      {visibleChips.map((v) => (
                        <span
                          key={v.value}
                          className="flex items-center bg-muted text-foreground px-2 py-0.5 rounded text-xs max-w-[100px] truncate"
                        >
                          {v.label}
                          <span
                            className="ml-1 cursor-pointer text-red-500 hover:text-red"
                            onClick={(e) => {
                              e.stopPropagation();
                              const newValue = selectedValues.filter(
                                (item) => item.value !== v.value,
                              );
                              onChange?.(newValue);
                            }}
                          >
                            ✕
                          </span>
                        </span>
                      ))}
                      {remainingCount > 0 && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          +{remainingCount} more
                        </span>
                      )}
                    </>
                  )
                ) : (
                  <span className="text-foreground/50">{placeholder}</span>
                )
              ) : renderValue && (value as ShadCNSelectOption)?.label ? (
                renderValue(value as ShadCNSelectOption)
              ) : (
                <span
                  className={`truncate ${(value as ShadCNSelectOption)?.label ? "text-foreground" : "text-foreground/50"}`}
                >
                  {(value as ShadCNSelectOption)?.label || placeholder}
                </span>
              )}
            </div>

            <svg
              className="w-4 h-4 ml-2 text-gray-400"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          side="bottom"
          sideOffset={4}
          avoidCollisions={true}
          collisionPadding={10}
          className={cn(
            "font-normal z-50 p-0 rounded-md shadow-lg bg-background text-foreground w-auto min-w-[250px] max-w-[400px]",
            popoverContentClassName,
          )}
        >
          <Command
            className="flex flex-col"
            shouldFilter={false}
            defaultValue="__none__"
          >
            {/* TOP SEARCH */}
            <div className="p-3 border-b">
              <SearchInput
                value={input}
                onChange={(value) =>
                  setInput(sanitizeInput ? sanitizeInput(value) : value)
                }
                placeholder="Search..."
              />
            </div>
            {/* OPTIONS */}
            <CommandList
              className="font-normal max-h-60 overflow-y-auto p-2"
              onWheel={(e) => e.stopPropagation()}
            >
              {isLoading ? (
                // Show loader in the options area
                <DropdownLoader />
              ) : (
                <>
                  {filteredOptions.length === 0 && (
                    <div className="px-3 py-6 text-center text-sm text-main">
                      {input
                        ? creatable
                          ? "No results found. Type to create a new option."
                          : "No results found."
                        : noOptionsMessage || "No data available"}
                    </div>
                  )}

                  {filteredOptions?.map((opt) => (
                    <CommandItem
                      key={opt.value}
                      onSelect={() => handleSelect(opt)}
                      className={cn(
                        "font-normal cursor-pointer flex items-center gap-2 px-2 py-1.5 rounded",
                        "aria-selected:bg-transparent",
                        "hover:bg-muted",
                        "data-[selected=true]:bg-transparent",
                      )}
                    >
                      {multi && (
                        <Checkbox
                          checked={selectedValues?.some(
                            (v) => v.value === opt.value,
                          )}
                          readOnly
                        />
                      )}
                      {renderOption ? renderOption(opt) : <span className="flex-1 text-sm">{opt.label}</span>}

                      {selectedValues.some((v) => v.value === opt.value) && (
                        <Check className="h-4 w-4 text-primary flex-shrink-0" />
                      )}

                      {showFavorite && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            onToggleFavorite?.(opt);
                          }}
                          className="ml-auto flex-shrink-0 flex items-center justify-center"
                        >
                          <Star
                            className={cn(
                              "h-4 w-4",
                              isFavorite?.(opt)
                                ? "fill-yellow-400 stroke-yellow-400"
                                : "fill-none stroke-gray-400"
                            )}
                          />
                        </button>
                      )}
                    </CommandItem>
                  ))}


                  {creatable &&
                    input &&
                    !filteredOptions.some(
(o) => o.label.trim().toLowerCase() === input.trim().toLowerCase()
                    ) && (
                      <CommandItem
                        className="text-green-500 cursor-pointer hover:bg-green-100 dark:hover:bg-green-900/40"
                        onSelect={() => {
                          if (onCreateOption) {
                            onCreateOption(input);
                            // Single select: close the list once the new option is chosen.
                            if (!multi && !keepOpenAfterSelect) setOpen(false);
                          } else {
                            handleSelect({ label: input, value: input });
                          }
                        }}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Create "{input}"
                      </CommandItem>
                    )}
                </>
              )}
            </CommandList>

            {/* BOTTOM ACTIONS */}
            {!isLoading &&
              ((multi && (options?.length > 0 || selectedValues?.length > 0)) ||
                (!multi && showClearOption && selectedValues.length > 0) ||
                showAddNew) && (
                <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between p-3 border-t">
                  {/* ✅ count only for multi, only once */}
                  <span className="text-xs text-main">
                    {multi && options?.length > 0
                      ? value?.length === options?.length
                        ? `All selected`
                        : `${value?.length || 0} of ${options?.length} selected`
                      : ""}
                  </span>

                  <div className="max-xl:flex-wrap flex items-center gap-2">
                    {!multi && showClearOption && selectedValues.length > 0 && (
                      <Button
                        variant="ghost"
                        className="hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-500"
                        size="sm"
                        onClick={handleClear}
                      >
                        Clear
                      </Button>
                    )}
                    {/* ✅ Only show Clear All if something is selected */}
                    {multi && selectedValues?.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleClear}
                        className="text-xs h-8 hover:bg-destructive/10 hover:text-destructive"
                      >
                        Clear All
                      </Button>
                    )}
                    {/* ✅ Select All always visible for multi */}
                    {multi && options?.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleSelectAll}
                        className="text-xs h-8"
                      >
                        {selectedValues?.length === options?.length
                          ? "Deselect All"
                          : "Select All"}
                      </Button>
                    )}
                    {showAddNew && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleSelect({
                            label: addNewLabel,
                            value: "__add_new__",
                          })
                        }
                        className="text-xs h-8 flex items-center gap-1"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {addNewLabel}
                      </Button>
                    )}
                  </div>
                </div>
              )}
          </Command>
        </PopoverContent>
      </Popover>
    </>
  );
};
