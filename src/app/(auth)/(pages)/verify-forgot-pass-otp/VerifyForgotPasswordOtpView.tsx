"use client"

import ActiveSessionGate from "../../components/ActiveSessionGate";
import { useState, Suspense } from "react";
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

import { Loader2, Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Logo } from "@/app/(common)/(components)/Logo";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { toast } from "sonner";
import { useOtpCountdown } from "../../useOtpCountdown";
import { OtpResendSection } from "../../components/OtpResendSection";
import { formatOTPInput } from "../../utils";
import { verifyOtp, sendOtp } from "../../api/forgotPasswordApi";
import { useRouter } from "next/navigation";
interface OTPVerificationPageProps {
  onVerificationSuccess: () => void;
  onBackToSignup: () => void;
  registeredEmail: string;
}

function OTPVerificationPageContent({
  onVerificationSuccess,
  onBackToSignup,
  registeredEmail,
}: OTPVerificationPageProps) {



  const [otpCode, setOtpCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  // NA-2852: countdown = how long the server says the current OTP is valid
  // (survives a page refresh; the server also refuses an early resend).
  // Forgot Password never says whether the address exists, so there is no server
  // status to ask for: the countdown resumes the deadline stored when the code
  // was requested, and survives a refresh.
  const forgotEmail = localStorage.getItem("fp_email");
  const { secondsLeft: resendCooldown, startFrom: startResendCountdown } =
    useOtpCountdown(
      async () => null,
      true,
      forgotEmail ? `otp-deadline:forgot:${forgotEmail.toLowerCase()}` : undefined,
    );
  const [error, setError] = useState("");
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);

  const router = useRouter();



  const handleOTPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6); // Only digits, max 6 characters
    setOtpCode(value);
    setError("");
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setError("Please enter a valid 6-digit OTP code");
      return;
    }

    if (!forgotEmail) {
      setError("Invalid or expired OTP.");
      return;
    }

    setIsVerifying(true);
    setError("");

    try {
      const result = await verifyOtp(otpCode, forgotEmail);

      // Handle based on status code/message
      if (result?.status === 200) {
        toast.success(result.message);
        // The OTP is exchanged for a short-lived, single-use token; the
        // Set Password page refuses a bare userId.
        if (!result?.resetToken) {
          setError("Verification succeeded but no reset link was issued. Please try again.");
          return;
        }
        window.location.href = `/set-forgot-password?token=${encodeURIComponent(result.resetToken)}`;
      } else {
        setError(result?.message || "Invalid or expired OTP.");
      }
    } catch (error: any) {
      setError(error.message || "Invalid or expired OTP.");
    } finally {
      setIsVerifying(false);
    }
  };


  const handleResendOTP = async () => {
    if (!forgotEmail) {
      setError("Please request a new code from the Forgot Password page.");
      return;
    }

    setIsResending(true);
    setError("");

    try {
      // Same neutral request as the first send.
      const res = await sendOtp(forgotEmail);
      setOtpCode("");
      startResendCountdown(300);
      toast.success(res?.message);
    } catch (error: any) {
      setError(typeof error === "string" ? error : "Failed to resend OTP");
    } finally {
      setIsResending(false);
    }
  };

  const handleProceedToLogin = () => {
    setShowSuccessDialog(false);
    onVerificationSuccess(); // This will navigate to login
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <Logo size="lg" />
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
          <Card className="shadow-2xl border-0">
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
                <span className="font-semibold text-blue-600">
                  {forgotEmail}
                </span>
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
                  disabled={otpCode.length !== 6 || isVerifying || isResending}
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
                  onResend={handleResendOTP}
                />

                {/* Back to Signup */}
                <div className="text-center pt-4 border-t border-border">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      router.push("/sign-in")
                    }}
                    disabled={isVerifying}
                    className="gap-2 text-gray-600 hover:text-gray-800"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Login
                  </Button>
                </div>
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
          <DialogHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <DialogTitle className="text-xl font-bold text-gray-900">
              Password Sent Successfully
            </DialogTitle>
            <DialogDescription className="text-gray-600 mt-2">
              Your password has been sent to your registered email address.
              Please check your inbox or spam folder.
              <br />
              <br />
              <span className="font-semibold text-blue-600">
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
    </div>
  );
}




function OTPVerificationPageWrapper({
  onVerificationSuccess,
  onBackToSignup,
  registeredEmail,
}: OTPVerificationPageProps) {

  return (
    <ActiveSessionGate purpose="resetting a password">
      <OTPVerificationPageContent
        onVerificationSuccess={onVerificationSuccess}
        onBackToSignup={onBackToSignup}
        registeredEmail={registeredEmail}
      />
    </ActiveSessionGate>
  );
}


export default function OTPVerificationPage(props: OTPVerificationPageProps) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <OTPVerificationPageWrapper {...props} />
    </Suspense>
  );
}