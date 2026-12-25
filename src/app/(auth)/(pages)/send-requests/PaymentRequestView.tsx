"use client";
import { CancelActionButton } from "@/app/(common)/(components)/(models)/buttons";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/(common)/(components)/(models)/card";
import { Logo } from "@/app/(common)/(components)/Logo";
import { CreditCard, Banknote, Loader2 } from "lucide-react";
import { fetchPaymentModes } from "@/services/subscription/subscriptionApi";
import { sendOfflinePaymentRequest } from "../../api/paymentApi";

function PaymentRequestPageContenet() {
  const params = useSearchParams();
  const userId = params.get("userId");
  const passwordSet = params.get("passwordSet") === "true";
  const [offlineRequestModalOpen, setOfflineRequestModalOpen] = useState(false);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paymentModes, setPaymentModes] = useState<any[]>([]);
  const [selectedMode, setSelectedMode] = useState<string | null>(null);
  const [showOfflineDetails, setShowOfflineDetails] = useState(false);


  // Load the payment mode
  const loadPaymentModes = async () => {
    try {
      const result = await fetchPaymentModes();
      setPaymentModes(result.data || []);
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

  const handleSendOfflinePaymentRequest1 = async () => {
    try {
      if (!userId) {
        toast.error("User ID not found");
        return;
      }
      setLoading(true);
      const result = await sendOfflinePaymentRequest(userId);
      if (result.success) {
        toast.success(result.message);
        setOpen(false);
        window.location.href = "/sign-in";
      } else {
        toast.error(result.message);
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Handle Online Payment
  const handleOnlinePayment = () => {
    if (!userId) {
      toast.error("User ID not found");
      return;
    }

    // Hard redirect (full page reload)
    window.location.href = `/plan-payment?userId=${userId}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex justify-center mb-6">
            <Logo size="lg" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Complete Your Registration
          </h1>
          <p className="text-gray-600 text-sm max-w-xl mx-auto">
            Please choose a payment option to continue with your account setup.
          </p>
        </div>

        {/* Payment Options (shown only if no mode selected OR online chosen fails) */}
        {selectedMode === null && (
          <div className="max-w-md mx-auto">
            <Card className="shadow-2xl border-0">
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-2xl font-bold text-gray-900">
                  Select Payment Method
                </CardTitle>
                <CardDescription className="text-gray-600">
                  You can proceed with online payment or request offline approval.
                </CardDescription>
              </CardHeader>

              <CardContent className="px-6 pb-6">
                <div className="flex flex-col gap-4">
                  {paymentModes.map((mode) => {
                    const modeName = mode.mode_name?.toLowerCase() || "";

                    return (
                      <Button
                        key={mode.payment_mode_id}
                        onClick={() => {
                          if (modeName.includes("offline")) {
                            setSelectedMode("offline");
                          } else if (modeName.includes("online")) {
                            handleOnlinePayment();
                          }
                        }}
                        variant={modeName.includes("offline") ? "outline" : "default"}
                        className={`h-12 flex items-center justify-center gap-2 ${modeName.includes("offline")
                          ? "text-gray-800 border-border hover:bg-gray-50"
                          : "font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg text-white"
                          }`}
                      >
                        {modeName.includes("offline") ? (
                          <>
                            <Banknote className="h-5 w-5 text-green-600" />
                            {mode.mode_name}
                          </>
                        ) : (
                          <>
                            <CreditCard className="h-5 w-5" />
                            {mode.mode_name}
                          </>
                        )}
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Offline Info Card (shown when offline selected) */}
        {selectedMode === "offline" && (
          <div className="max-w-md mx-auto mt-6">
            <Card className="border border-dashed border-border shadow-md">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-gray-900">
                  Send Offline Payment Request
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-sm mb-4">
                  Your request will be sent to the admin for approval. Once
                  approved, you’ll be notified and able to continue with
                  registration.
                </p>
                <div className="max-xl:flex-wrap flex justify-end gap-2">
                  <CancelActionButton
                    variant="outline"
                    className="gap-2 bg-background hover:bg-muted"
                    onClick={() => setSelectedMode(null)} // go back to payment options
                  >
                    {null}
                    Cancel
                  </CancelActionButton>
                  <Button
                    onClick={handleSendOfflinePaymentRequest1}
                    disabled={loading}
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Sending...
                      </>
                    ) : (
                      "Send Request"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Footer */}
        <div className="mt-16 text-center text-sm text-gray-500">
          <p>© 2026 Norbik HRMS. All rights reserved.</p>
          <p className="mt-2">
            Need help? Contact our support team for assistance.
          </p>
        </div>
      </div>

      {/* Offline Request Dialog */}
    </div>
  );
}


export default function PaymentRequestPage(){
  
  return (
    <>
      <Suspense>
        <PaymentRequestPageContenet />
      </Suspense>
    
    </>

)
  
  
}
