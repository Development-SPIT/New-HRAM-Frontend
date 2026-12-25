"use client"

import { useState, useEffect, useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/(common)/(components)/(models)/card";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/app/(common)/(components)/(models)/dialog";

import { Loader2, Mail, CheckCircle, X } from "lucide-react";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Logo } from "@/app/(common)/(components)/Logo";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { toast } from "sonner";
import { verifyOTP, resendOTP, getOtpSecondsLeft } from "@/services/subscription/subscriptionApi";
import { useOtpCountdown, secondsLeftFromError } from "../../useOtpCountdown";
import { OtpResendSection } from "../../components/OtpResendSection";
import { formatOTPInput, readRegistrationUserId } from "../../utils";
import { clearRegistrationState, REGISTRATION_OTP_DEADLINE_PREFIX } from "@/lib/appStorage";

import { OfflineRequestModal, PaymentOptionModal } from "../../components/PaymentModals";
import { sendOfflinePaymentRequest, fetchPaymentModes } from "@/services/subscription/subscriptionApi";
import { useRouter } from "next/navigation";

interface OTPVerificationPageProps {
  onVerificationSuccess: () => void;
  onBackToSignup: () => void;
  registeredEmail: string;
}
function OTPVerificationPage({
  onVerificationSuccess,
  onBackToSignup,
  registeredEmail,
}: OTPVerificationPageProps) {

  // NA-2958: read after mount (never during SSR/hydration) and validate it.
  // `ready` separates "not loaded yet" from "no registration in this browser".
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setUserId(readRegistrationUserId());
    setReady(true);
  }, []);
  const noRegistration = ready && !userId;

  const [otpCode, setOtpCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  // NA-2912: one request at a time across Verify and Resend. A ref, not
  // state, because two clicks in the same tick both see stale state.
  const otpRequestLockRef = useRef(false);
  const [isVerified, setIsVerified] = useState(false);
  // NA-2852: countdown = how long the server says the current OTP is valid
  // (survives a page refresh; the server also refuses an early resend).
  const { secondsLeft: resendCooldown, startFrom: startResendCountdown } =
    useOtpCountdown(
      () => getOtpSecondsLeft(userId as string),
      !!userId,
      userId ? `${REGISTRATION_OTP_DEADLINE_PREFIX}${userId}` : undefined,
      // backend without /otp-status and nothing stored: the OTP that sign-up
      // just sent is valid 5 minutes, so count those down instead of showing
      // "Resend" immediately
      300,
    );
  const [error, setError] = useState("");
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false); // show first
  const [offlineRequestModalOpen, setOfflineRequestModalOpen] = useState(false);
  const [localregisteredEmail, setLocalRegisteredEmail] = useState("");
  const [nextAction, setNextAction] = useState<null | (() => Promise<void>)>(null);
  const [localRegisteredPhone, setLocalRegisteredPhone] = useState("");


  useEffect(() => {
    const email = localStorage.getItem("registeredEmail");
    const phone = localStorage.getItem("registeredPhoneNumber");

    if (email) setLocalRegisteredEmail(email);
    if (phone) setLocalRegisteredPhone(phone);
  }, []);

  const router = useRouter();

  const onBackToSignup1 = () => {
    router.push("/sign-up"); // (was "/signup", a 404)
  };

  // The stored user id does not exist on this backend (stale value from an
  // earlier attempt / another environment): drop it and send the user back.
  const handleUnknownUser = (message?: string) => {
    clearRegistrationState();
    setUserId(null);
    setError(message || "This registration could not be found. Please sign up again.");
  };

  const maskEmail = (email: string) => {
    if (!email) return "";

    const [name, domain] = email.split("@");
    const maskedName = name.length > 2
      ? name[0] + "***" + name[name.length - 1]
      : name[0] + "*";

    return `${maskedName}@${domain}`;
  };

  const maskPhone = (phone: string) => {
    if (!phone) return "";
    return phone.replace(/(\d{2})\d{5}(\d{3})/, "$1*****$2");
    // Example: 9876543210 → 98*****210
  };


  const handleOfflinePayment = () => {
    setPaymentModalOpen(false); // close payment option modal
    setOfflineRequestModalOpen(true); // open offline request modal
    localStorage.setItem("paymentMode", "offline");

  };

  const handleOnlinePayment = () => {
    window.location.href = `/sign-in`;
  };


  const handleSendOfflinePaymentRequest = async () => {
    try {
      if (!userId) {
        toast.error("User ID not found");
        return;
      }
      const result = await sendOfflinePaymentRequest(userId);
      if (result.success) {
        toast.success(result.message);
        setOfflineRequestModalOpen(false); // close modal on success
        window.location.href = "/sign-in";
      } else {
        toast.error(result.message);
      }
    } catch (err: any) {
      toast.error(err.message);
    }
  };
  // Load the payment mode
  const loadPaymentModes = async () => {
    try {
      const result = await fetchPaymentModes();
    } catch (err) {
      if (err instanceof Error) {
        console.error("Error fetching payment modes:", err.message);
      } else {
        console.error("Unknown error fetching payment modes:", err);
      }
    }
  };

  useEffect(() => {
    loadPaymentModes();
  }, []);
  //

  const handleOTPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6); // Only digits, max 6 characters
    setOtpCode(value);
    setError("");
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      handleUnknownUser("Registration details were not found in this browser. Please sign up again.");
      return;
    }
    if (otpCode.length !== 6) {
      setError("Please enter a valid 6-digit OTP code");
      return;
    }

    if (otpRequestLockRef.current || isVerified) return;
    otpRequestLockRef.current = true;
    setIsVerifying(true);
    setError("");

    try {
      const result = await verifyOTP(otpCode, userId);
      if (process.env.NODE_ENV !== "production") console.log("res OTP", result);

      if (
        result?.statusCode === 200 &&
        result?.message?.includes("account setup is complete")
      ) {
        setIsVerified(true);
        toast.success(result.message);

        // 🧭 Determine redirection logic but don't execute yet
        const isTrial = localStorage.getItem("selectedPlanTrial") === "true";

        // ✅ Define what to do *after clicking Proceed*
        const determineNextAction = async () => {
          if (isTrial) {
            // Directly redirect if trial
            window.location.href = "/sign-in";
            return;
          }

          // Fetch payment modes
          const modesRes = await fetchPaymentModes();
          const modes = modesRes?.data || [];

          if (modes.length === 1) {
            const modeName = modes[0].mode_name.toLowerCase();

            if (modeName.includes("offline")) {
              await handleSendOfflinePaymentRequest();
            } else if (modeName.includes("online")) {
              window.location.href = `/plan-payment?userId=${userId}`;
            }
          } else if (modes.length > 1) {
            window.location.href = `/send-requests?userId=${userId}`;
          } else {
            toast.error("No payment modes available. Please contact support.");
          }
        };

        // Store this function for later use
        setNextAction(() => determineNextAction);

        // ✅ Show success dialog
        setShowSuccessDialog(true);
      } else {
        setError(result?.message || "OTP verification failed");
      }
    } catch (error: any) {
      setError(error.message || "OTP verification failed");
    } finally {
      otpRequestLockRef.current = false;
      setIsVerifying(false);
    }
  };

  const handleResendOTP = async () => {
    if (!userId) {
      handleUnknownUser("Registration details were not found in this browser. Please sign up again.");
      return;
    }
    if (isResending || resendCooldown > 0) return; // no duplicate requests
    if (otpRequestLockRef.current || isVerified) return; // verify in flight / done (NA-2912)
    otpRequestLockRef.current = true;

    setIsResending(true);
    setError("");
    setOtpCode("");

    try {
      const res = await resendOTP(userId, "Account Verification");
      // the new OTP is valid 5 minutes; prefer the backend's own figure
      startResendCountdown(res?.seconds_left ?? 300);
      toast.success("OTP resent successfully");
    } catch (error: any) {
      const wait = secondsLeftFromError(error);
      if (wait) {
        startResendCountdown(wait);
      } else if (/user not found|user id/i.test(String(error?.message))) {
        handleUnknownUser();
        return;
      }
      setError(error.message || "Failed to resend OTP");
    } finally {
      otpRequestLockRef.current = false;
      setIsResending(false);
    }
  };

  const handleProceedToLogin = async () => {
    setShowSuccessDialog(false);

    if (nextAction) {
      await nextAction(); // Run stored redirect logic
    } else {
      // Fallback to your existing navigation
      onVerificationSuccess();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <Logo size="xl" usedynamiclogo={false} />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4 text-[28px]">
            Verify Your Email
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto text-[14px]">
            We've sent a 6-digit verification code to your email address
          </p>
        </div>

        {/* Main Content */}
        <div className="max-w-md mx-auto">
          <Card className="shadow-2xl border-0 relative overflow-hidden">
            <button
              type="button"
              onClick={onBackToSignup1}
              className="absolute top-4 right-4 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full p-1 transition-colors z-10"
              disabled={isVerifying}
            >
              <X className="h-5 w-5" />
            </button>
            {noRegistration && (
              <div className="mx-6 mt-6 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                No registration in progress was found in this browser.{" "}
                <button type="button" className="font-semibold underline" onClick={onBackToSignup1}>
                  Start the sign-up again
                </button>
                .
              </div>
            )}
            <CardHeader className="text-center pb-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4 mx-auto">
                <Mail className="h-8 w-8 text-blue-600" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">
                Enter Verification Code
              </CardTitle>
              <CardDescription className="text-gray-600">
                Please enter the 6-digit code sent to
                <br />
                <span className="font-semibold text-blue-600 block">
                  {maskEmail(localregisteredEmail)}
                </span>

                {localRegisteredPhone && (
                  <span className="font-semibold text-blue-600 block">
                    {maskPhone(localRegisteredPhone)}
                  </span>
                )}

              </CardDescription>
            </CardHeader>

            <CardContent className="px-6 pb-6">
              <form onSubmit={handleVerifyOTP} className="space-y-6">
                {/* OTP Input */}
                <div className="space-y-2">
                  <Label htmlFor="otpCode" className="text-sm font-semibold">
                    Verification Code
                  </Label>
                  <Input
                    id="otpCode"
                    type="text"
                    placeholder="000 000"
                    value={formatOTPInput(otpCode)}
                    onChange={handleOTPChange}
                    disabled={isVerifying}
                    className="h-12 text-center text-2xl font-mono tracking-wider focus:border-primary focus:ring-primary"
                    maxLength={7} // 6 digits + 1 space
                  />

                  {error && (
                    <p className="text-sm text-red-600 mt-1">{error}</p>
                  )}
                </div>

                {/* Verify Button */}
                <Button
                  type="submit"
                  className="w-full h-12 font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg"
                  disabled={otpCode.length !== 6 || isVerifying || isResending || isVerified}
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Verify & Continue"
                  )}
                </Button>

                {/* Resend Section */}
                <OtpResendSection
                  resendCooldown={resendCooldown}
                  isResending={isResending}
                  disabled={isResending || isVerifying || isVerified || !userId}
                  note="OTP is valid for 5 minutes."
                  onResend={handleResendOTP}
                />

                {/* Back to Signup */}
              </form>
            </CardContent>
          </Card>


        </div>

        {/* Footer */}
        <div className="mt-16 text-center text-sm text-gray-500">
          <p>© 2026 Norbik HRMS. All rights reserved.</p>
          <p className="mt-2">
            If you continue to have trouble, please contact our support team.
          </p>
        </div>
      </div>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent
          onInteractOutside={(event) => event.preventDefault()}
          className="sm:max-w-md">
          <DialogHeader className="flex flex-col items-center text-center">
            {/* Icon */}
            <div className="flex justify-center mb-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>

            {/* Title */}
            <DialogTitle className="text-xl font-bold text-gray-900">
              Password Sent Successfully
            </DialogTitle>

            {/* Description */}
            <DialogDescription className="text-gray-600 mt-2 max-w-md text-center">
              Your password has been sent to your registered email address.
              Please check your inbox or spam folder.
              <br />
              <br />
              <span className="font-semibold text-blue-600 break-words">
                {registeredEmail}
              </span>
            </DialogDescription>
          </DialogHeader>


          <div className="flex flex-col gap-3 mt-6">
            <Button
              onClick={handleProceedToLogin}
              className="w-full h-12 font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg"
            >
              Proceed to Login
            </Button>

            <div className="text-center">
              <p className="text-sm text-gray-600">
                Use the password from your email to sign in
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <PaymentOptionModal
        open={paymentModalOpen}
        onOpenChange={setPaymentModalOpen}
        onOfflinePayment={handleOfflinePayment}
        onOnlinePayment={handleOnlinePayment}
      />

      <OfflineRequestModal
        open={offlineRequestModalOpen}
        onOpenChange={setOfflineRequestModalOpen}
        onSendRequest={handleSendOfflinePaymentRequest}
      />
    </div>

  );
}

export default OTPVerificationPage