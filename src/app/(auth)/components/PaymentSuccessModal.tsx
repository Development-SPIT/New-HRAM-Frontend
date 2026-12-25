import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/app/(common)/(components)/(models)/dialog";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { CheckCircle, Sparkles, Trophy, ArrowRight, Star } from "lucide-react";

interface PaymentSuccessModalProps {
  isOpen: boolean;
  planName: string;
  onClose: () => void;
  onProceedToLogin: () => void;
}

export function PaymentSuccessModal({
  isOpen,
  planName,
  onClose,
  onProceedToLogin,
}: PaymentSuccessModalProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleProceed = () => {
  onClose();
  // window.location.href = "/organization-profile"; // redirects to the page
  window.location.href = "/sign-in"; // redirects to the page

};
  const getPlanColor = (planName: string) => {
    const colors = {
      starter: "from-blue-500 to-cyan-500",
      growth: "from-green-500 to-emerald-500",
      pro: "from-purple-500 to-pink-500",
      enterprise: "from-orange-500 to-red-500",
    };
    return (
      colors[planName.toLowerCase() as keyof typeof colors] ||
      "from-blue-500 to-cyan-500"
    );
  };

  const getPlanBadgeColor = (planName: string) => {
    const colors = {
      starter: "bg-blue-100 text-blue-800 border-blue-200",
      growth: "bg-green-100 text-green-800 border-green-200",
      pro: "bg-purple-100 text-purple-800 border-purple-200",
      enterprise: "bg-orange-100 text-orange-800 border-orange-200",
    };
    return (
      colors[planName.toLowerCase() as keyof typeof colors] ||
      "bg-blue-100 text-blue-800 border-blue-200"
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent 
            onInteractOutside={(event) => event.preventDefault()}
className="sm:max-w-md border-0 bg-white shadow-2xl">
        {/* Confetti Animation */}
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute animate-bounce"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${1 + Math.random()}s`,
                }}
              >
                <Star
                  className="h-3 w-3 text-yellow-400 animate-spin"
                  style={{ animationDuration: `${0.5 + Math.random()}s` }}
                />
              </div>
            ))}
          </div>
        )}

        <div className="text-center space-y-6 py-4">
          {/* Success Icon with Animation */}
          <div className="relative mx-auto">
            <div
              className={`w-20 h-20 mx-auto rounded-full bg-gradient-to-r ${getPlanColor(
                planName
              )} flex items-center justify-center animate-pulse`}
            >
              <CheckCircle className="h-10 w-10 text-white animate-bounce" />
            </div>
            <div className="absolute -top-2 -right-2">
              <Trophy
                className="h-8 w-8 text-yellow-500 animate-bounce"
                style={{ animationDelay: "0.5s" }}
              />
            </div>
            <div className="absolute -bottom-1 -left-2">
              <Sparkles
                className="h-6 w-6 text-pink-500 animate-ping"
                style={{ animationDelay: "1s" }}
              />
            </div>
          </div>

          {/* Header */}
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold text-gray-900 mb-4">
              🎉 Payment Successful!
            </DialogTitle>
            <div className="space-y-3">
              <div className="flex items-center justify-center gap-2">
                <span className="text-lg text-gray-600">Welcome to the</span>
                <Badge
                  className={`text-sm font-semibold px-3 py-1 ${getPlanBadgeColor(
                    planName
                  )}`}
                >
                  {planName} Plan
                </Badge>
              </div>
              <DialogDescription className="text-gray-600 text-lg">
                Your subscription is now active and ready to use!
              </DialogDescription>
            </div>
          </DialogHeader>

          {/* Features Preview */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-4 space-y-3">
            <h4 className="font-semibold text-gray-900 flex items-center justify-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-500" />
              What's Next?
            </h4>
            <div className="grid gap-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span>Access your personalized dashboard</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span>Start managing your organization</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span>Explore all premium features</span>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-4">
            <Button
              onClick={handleProceed}
              className={`w-full py-6 text-lg font-semibold bg-gradient-to-r ${getPlanColor(
                planName
              )} hover:opacity-90 transition-all duration-300 transform hover:scale-[1.02] shadow-lg hover:shadow-xl`}
            >
              <span className="flex items-center gap-2">
                Get Started Now
                <ArrowRight className="h-5 w-5 animate-pulse" />
              </span>
            </Button>
            <p className="text-sm text-gray-500 mt-3">
              You'll be redirected to login to access your dashboard
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
