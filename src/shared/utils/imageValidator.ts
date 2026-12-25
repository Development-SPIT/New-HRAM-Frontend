export type AllowedMimeType =
  | "image/png"
  | "image/jpeg"
  | "image/jpg"
  | "image/svg+xml"
  | "image/webp"
  | "image/*"
  | "application/pdf";

export interface FileTypeRule {
  types: AllowedMimeType[];
  maxSize: number;
  label: string;
  dimensions?: { width: number; height: number };
}

export interface ValidateFileOptions {
  rules: FileTypeRule[];
  messages?: {
    unsupportedType?: string;
    fileTooLarge?: (label: string, maxSize: string) => string;
  };
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export const KB = 1024;
export const MB = 1024 * KB;

export const DOCUMENT_UPLOAD_RULES: FileTypeRule[] = [
  {
    types: ["application/pdf"],
    maxSize: 5 * MB,
    label: "Document",
  },
  {
    types: [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/svg+xml",
      "image/webp",
    ],
    maxSize: 2 * MB,
    label: "Image",
    dimensions: { width: 1920, height: 1080 },
  },
];

export const PROFILE_IMAGE_RULES: FileTypeRule[] = [
  {
    types: ["image/*"],
    maxSize: 2 * MB,
    label: "Profile image",
    dimensions: { width: 512, height: 512 },
  },
];

export function validateFile(
  file: File,
  options: ValidateFileOptions
): FileValidationResult {
  const { rules, messages = {} } = options;

  const matchedRule = rules.find((rule) =>
    rule.types.some((t) =>
      t === "image/*" ? file.type.startsWith("image/") : t === file.type
    )
  );

  if (!matchedRule) {
    const allowed = rules
      .flatMap((r) => r.types)
      .filter((t) => t !== "image/*")
      .join(", ");
    return {
      valid: false,
      error:
        messages.unsupportedType ??
        `Unsupported file format. Allowed: ${allowed || ".jpg,.jpeg,.png"}`,
    };
  }

  if (file.size > matchedRule.maxSize) {
    const sizeLabel =
      matchedRule.maxSize < MB
        ? `${Math.round(matchedRule.maxSize / KB)} KB`
        : `${(matchedRule.maxSize / MB).toFixed(0)} MB`;

    return {
      valid: false,
      error:
        messages.fileTooLarge?.(matchedRule.label, sizeLabel) ??
        `${matchedRule.label} size should not exceed ${sizeLabel}`,
    };
  }

  return { valid: true };
}

export function validateFiles(
  files: File[],
  options: ValidateFileOptions
): { validFiles: File[]; errors: string[] } {
  const validFiles: File[] = [];
  const errors: string[] = [];

  for (const file of files) {
    const result = validateFile(file, options);
    if (result.valid) {
      validFiles.push(file);
    } else {
      errors.push(result.error!);
    }
  }

  return { validFiles, errors };
}