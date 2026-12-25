"use client";

import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/app/(common)/(components)/(models)/dialog";
import {
  ArrowRight,
  CheckCircle,
  Mail,
  Phone,
  Sparkles
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SUPPORT_EMAIL, SUPPORT_PHONE } from "../constants";
interface ContactSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBackToPricing: () => void;
  supportPhone?: string;
  supportEmail?: string;
}

export function ContactSuccessModal({
  isOpen,
  onClose,
  onBackToPricing,
  supportPhone,
  supportEmail,
}: ContactSuccessModalProps) {
  const [showAnimation, setShowAnimation] = useState(false);
  const router = useRouter();
  useEffect(() => {
    if (isOpen) {
      setShowAnimation(true);
      const timer = setTimeout(() => setShowAnimation(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleBackToPricing = () => {
    onClose();
    if (onBackToPricing) {
      onBackToPricing();
    } else {
      router.push("/sign-up?pricing=true");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        onInteractOutside={(event) => event.preventDefault()}
        className="sm:max-w-md border-0 bg-white shadow-xl rounded-2xl">
        <div className="text-center space-y-4 py-3">
          {/* ✅ Success Icon */}
          <div className="relative mx-auto">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-white animate-bounce" />
            </div>
            {showAnimation && (
              <div className="absolute -top-1.5 -right-1.5">
                <Sparkles className="h-5 w-5 text-yellow-500 animate-ping" />
              </div>
            )}
          </div>

          {/* ✅ Header */}
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900">
              🎉 Request Submitted!
            </DialogTitle>
            <DialogDescription className="text-gray-600 text-base">
              Thank you for your interest in Norbik HRMS. Our team will contact you soon.
            </DialogDescription>
          </DialogHeader>

          {/* ✅ Next Steps */}

          {/* ✅ Contact Info */}
          <div className="bg-gray-50 rounded-lg p-3 text-sm">
            <h4 className="font-semibold text-gray-900 mb-2">Need immediate help?</h4>
            <div className="space-y-1.5">
              <div className="flex items-center justify-center gap-2">
                <Phone className="h-4 w-4 text-blue-600" />
                <span>{supportPhone || SUPPORT_PHONE}</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <Mail className="h-4 w-4 text-green-600" />
                <span>{supportEmail || SUPPORT_EMAIL}</span>
              </div>
            </div>
          </div>

          {/* ✅ Action Button */}
          <div className="pt-2">
            <Button
              onClick={handleBackToPricing}
              className="w-full py-4 text-base font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-md"
            >
              <span className="flex items-center gap-2">
                Back to Pricing
                <ArrowRight className="h-4 w-4" />
              </span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );

}
