"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { formatCountdown } from "../useOtpCountdown";

interface OtpResendSectionProps {
  /** Seconds left before a new code can be requested. */
  resendCooldown: number;
  isResending: boolean;
  disabled?: boolean;
  onResend: () => void;
  /** Shown above the question, e.g. how long the code is valid. */
  note?: string;
}

/** "Didn't receive the code?" block shared by every OTP screen. */
export function OtpResendSection({
  resendCooldown,
  isResending,
  disabled = isResending,
  onResend,
  note,
}: OtpResendSectionProps) {
  return (
    <div className="text-center space-y-3">
      {note && <p className="text-sm font-semibold text-center">{note}</p>}
      <p className="text-sm text-gray-600">Didn&apos;t receive the code?</p>

      {resendCooldown > 0 ? (
        <p className="text-sm text-gray-500">
          Resend code in {formatCountdown(resendCooldown)}
        </p>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={onResend}
          disabled={disabled}
          className="gap-2"
        >
          {isResending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Resending...
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" />
              Resend Code
            </>
          )}
        </Button>
      )}
    </div>
  );
}
