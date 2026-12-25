import { CancelActionButton } from "@/app/(common)/(components)/(models)/buttons";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  PROFILE_IMAGE_RULES,
  validateFile,
} from "@/shared/utils/imageValidator";
import {
  Building2,
  Eye,
  Pencil,
  Save,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { hasEditAccess } from "@/shared/utils/permissionChecks";
import { AppFormData, Currency } from "../types";

interface HeaderProps {
  isEditing?: boolean;
  isHeaderEditing?: boolean;
  setIsEditing?: (value: boolean) => void;
  setIsHeaderEditing?: (value: boolean) => void;
  formData: AppFormData;
  onEditProfile?: () => void;
  handleSave: () => void;
  handleCancel?: () => void;
  onLogoChange?: (value: string) => void;
  onUploadStatusChange?: (isNew: boolean) => void;
  currencies?: Currency[];
  currencyForm?: {
    code: string | null;
    symbol: string | null;
    name: string | null;
    decimalPlaces: string;
    format: string;
  };
  showAddCurrencyDialog?: boolean;
  handleCurrencyFormChange?: (field: string, value: string) => void;
  handleSaveAndSelectCurrency?: () => void;
  handleCancelCurrency?: () => void;
  handleCurrencyChange?: (value: string) => void;
  isPrimaryContactSameAsBilling?: boolean;
  handlePrimaryContactSameAsBilling?: (checked: boolean) => void;
}

const Header = ({
  formData,
  isEditing,
  isHeaderEditing,
  setIsEditing,
  setIsHeaderEditing,
  handleSave,
  handleCancel,
  onLogoChange,
  onEditProfile,
  onUploadStatusChange,
}: HeaderProps) => {
  const isEditingMode = isHeaderEditing !== undefined ? isHeaderEditing : (isEditing ?? false);
  const setEditingMode = setIsHeaderEditing || setIsEditing || (() => { });
  const [isLandscape, setIsLandscape] = useState<boolean | null>(null);
  const [logoSizeClass, setLogoSizeClass] = useState("w-24 h-24");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLogoPreviewOpen, setIsLogoPreviewOpen] = useState(false);

  const getLogoUrl = () => {
    if (formData.logoPreviewBase64) {
      return formData.logoPreviewBase64;
    }
    if (formData.logoPreviewBase64 === "") {
      return null;
    }
    if (formData.logo) {
      if (formData.logo.startsWith("data:") || formData.logo.startsWith("http")) {
        return formData.logo;
      }
      const baseUrl =
        process.env.NEXT_PUBLIC_API_URL ||
        process.env.NEXT_PUBLIC_HRMS_API_URL ||
        "";
      return `${baseUrl}${formData.logo}`;
    }
    return null;
  };

  const currentLogo = getLogoUrl();

  const handleFileSelect = (file: File) => {
    const result = validateFile(file, {
      rules: PROFILE_IMAGE_RULES,
    });

    if (!result.valid) {
      toast.error(result.error || "Invalid file format or size");
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      const base64 = e.target?.result as string;

      onLogoChange?.(base64);
      onUploadStatusChange?.(true);

      toast.success("Logo uploaded. Remember to save changes.");
    };

    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
    e.target.value = "";
  };

  const handleRemoveLogo = (e: React.MouseEvent) => {
    e.stopPropagation();

    onLogoChange?.("");
    onUploadStatusChange?.(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    toast.info("Logo removed. Remember to save changes.");
  };

  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  useEffect(() => {
    if (!currentLogo) {
      setIsLandscape(null);
      setLogoSizeClass("w-24 h-24");
      return;
    }

    const img = new Image();
    img.src = currentLogo;

    img.onload = () => {
      const ratio = img.width / img.height;
      const isWide = ratio > 1.4;
      const isVeryWide = ratio > 2.5;

      setIsLandscape(isWide);

      // ======================
      // SMART SIZE SCALING
      // ======================
      if (isVeryWide) {
        setLogoSizeClass("w-40 h-24"); // big horizontal banner
      } else if (isWide) {
        setLogoSizeClass("w-32 h-24"); // medium wide logo
      } else {
        setLogoSizeClass("w-24 h-24"); // square logo
      }
    };
  }, [currentLogo]);

  return (
    <div className="">
      <div className="relative bg-background rounded-t-[10px] border-1 text-foreground overflow-hidden bg-gradient-to-r from-brand-primary via-brand-primary to-brand-accent">
        {/* overlays */}
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-white/10 dark:from-gray-800 to-transparent" />

        {/* decorative circles */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-48 translate-x-48" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-32 -translate-x-32" />

        <div className="relative px-6 py-12">
          <div className="mx-3">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  {/* LOGO / BRANDING BLOCK */}
                  <div className="relative">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {/* Logo or optional placeholder */}
                    <div
                      className={`relative ${logoSizeClass} rounded-2xl overflow-hidden
      shadow-md bg-white dark:bg-card flex flex-col
      items-center justify-center border-2 border-white/20
      transition-all duration-300 ${isEditingMode &&
                          hasEditAccess("Organization Setting", "Profile")
                          ? "cursor-pointer group"
                          : ""
                        }`}
                      onClick={() => {
                        if (
                          isEditingMode &&
                          hasEditAccess("Organization Setting", "Profile")
                        ) {
                          handleTriggerUpload();
                        }
                      }}
                    >
                      {currentLogo ? (
                        <img
                          src={currentLogo}
                          alt="Organization Logo"
                          className="w-full h-full object-contain p-2"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-1 text-muted-foreground">
                          <Building2 className="h-7 w-7 opacity-60" />
                          <span className="text-xs font-medium">No Logo</span>
                        </div>
                      )}

                      {isEditingMode &&
                        hasEditAccess("Organization Setting", "Profile") && (
                          <div className="absolute inset-0 bg-black/60 opacity-0
          group-hover:opacity-100 transition-opacity duration-200
          flex flex-col items-center justify-center text-white
          text-center p-1">
                            <Upload className="h-5 w-5 mb-1" />
                            <span className="text-[11px] font-semibold">
                              {currentLogo ? "Change Logo" : "Upload Logo"}
                            </span>
                            <span className="text-[9px] text-white/70">
                              JPG, PNG, SVG
                            </span>
                          </div>
                        )}
                    </div>

                    {/* Logo actions only appear in Edit Profile mode */}
                    {isEditingMode &&
                      hasEditAccess("Organization Setting", "Profile") && (
                        <div className="max-xl:flex-wrap absolute -bottom-2 -right-2 flex items-center gap-1 z-10">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTriggerUpload();
                            }}
                            title={currentLogo ? "Change Logo" : "Upload Logo"}
                            className="p-2 bg-white dark:bg-card text-brand-primary
            rounded-full shadow-lg border border-border/80
            hover:bg-gray-100 dark:hover:bg-accent
            hover:scale-110 active:scale-95 transition-all"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          {currentLogo && (
                            <button
                              type="button"
                              onClick={handleRemoveLogo}
                              title="Remove Logo"
                              className="p-2 bg-red-500 hover:bg-red-600
              text-white rounded-full shadow-lg border border-red-400
              hover:scale-110 active:scale-95 transition-all"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    {!isEditingMode && currentLogo && (
                      <button
                        type="button"
                        onClick={() => setIsLogoPreviewOpen(true)}
                        title="View Logo"
                        aria-label="View organization logo"
                        className="absolute -bottom-2 -right-2 z-10
      p-2 rounded-full bg-white dark:bg-card
      text-brand-primary shadow-lg border border-border/80
      hover:bg-gray-100 dark:hover:bg-accent
      hover:scale-110 active:scale-95 transition-all"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    )}
                  </div>



                  {/* ======================
                      TITLE SECTION
                  ====================== */}
                  <div>
                    <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm mb-2">
                      <Sparkles className="h-3 w-3 mr-1" />
                      Organization Settings
                    </Badge>

                    <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                      {formData?.organizationName}
                    </h1>

                    <p className="text-white/80 text-sm md:text-base">
                      Configure your organization details and preferences
                    </p>
                  </div>
                </div>
              </div>

              {/* ======================
                  HEADER ACTIONS (Save / Cancel / Edit)
              ====================== */}
              <div className="flex items-center gap-2 self-start md:self-center">
                {isEditingMode ? (
                  <div className="max-xl:flex-wrap flex items-center gap-2 bg-white/10 backdrop-blur-md p-1.5 rounded-xl border border-white/20">
                    {handleCancel && (
                      <CancelActionButton
                        type="button"
                        variant="outline"
                        onClick={handleCancel}
                        className="bg-white/20 hover:bg-white/30 text-white border-white/30 hover:text-white"
                      >
                        {null}
                        Cancel
                      </CancelActionButton>
                    )}
                    <Button
                      type="button"
                      onClick={handleSave}
                      className="bg-white hover:bg-white/90 text-brand-primary font-semibold shadow-md"
                    >
                      <Save className="h-4 w-4 mr-1.5" />
                      Save Changes
                    </Button>
                  </div>
                ) : (
                  hasEditAccess("Organization Setting", "Profile") && (
                    <Button
                      type="button"
                      onClick={() => {
                        if (onEditProfile) {
                          onEditProfile();
                        } else {
                          setEditingMode(true);
                        }
                      }}
                      className="bg-white/20 hover:bg-white/30 text-white border border-white/30 backdrop-blur-md"
                    >
                      <Pencil className="h-4 w-4 mr-1.5" />
                      Edit Profile
                    </Button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Organization Logo Preview Modal */}
      {isLogoPreviewOpen && currentLogo && (
        <div
          className="fixed inset-0 z-[100] flex items-center
      justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setIsLogoPreviewOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Organization logo preview"
            className="relative w-full max-w-3xl max-h-[90vh]
        rounded-xl bg-white dark:bg-card border
        border-border shadow-2xl p-4 md:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              type="button"
              onClick={() => setIsLogoPreviewOpen(false)}
              aria-label="Close logo preview"
              title="Close"
              className="absolute right-3 top-3 z-10
          rounded-full p-2 bg-muted text-foreground
          hover:bg-muted/70 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-lg font-semibold text-foreground mb-4 pr-10">
              Organization Logo
            </h2>

            {/* Full-size image */}
            <div className="flex items-center justify-center
        w-full h-[65vh] rounded-lg bg-muted/30 overflow-hidden">
              <img
                src={currentLogo}
                alt={`${formData?.organizationName || "Organization"} logo`}
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>

  );
};

export default Header;
