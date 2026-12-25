"use client"
import { Suspense } from "react";
import { useState, useEffect } from "react";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/app/(common)/(components)/(models)/card";

import { Button } from "@/app/(common)/(components)/(models)/button";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { Separator } from "@/app/(common)/(components)/(models)/separator";

import {
  ArrowLeft,
  CreditCard,
  Shield,
  Check,
  User,
  Loader2,
} from "lucide-react";

import { PaymentSuccessModal } from "../../components/PaymentSuccessModal";
import { useSearchParams } from "next/navigation";
import { getPlanAllDetails } from "@/services/subscription/subscriptionApi";
import { submitPaymentDetails } from "../../api/paymentApi";
import { toast } from "sonner";
import { FieldError } from "@/app/(common)/(components)/(models)/inputs";

type PaymentPageContentProps = {
    planId: string | null;
    userId: string | null;
    onBack: () => void;
    onPaymentSuccess: (planName: string) => void;
    onProceedToLogin: () => void;
};


function PaymentPageContent({

    onBack,
    onPaymentSuccess,
    onProceedToLogin,
    planId,
    userId,
}: PaymentPageContentProps) {

    const [formData, setFormData] = useState({
        // Payment Information
        cardNumber: "",
        expiryDate: "",
        cvv: "",
        cardHolderName: "",

        // Billing Information
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        company: "",
        address: "",
        city: "",
        state: "",
        zipCode: "",
        country: "India",
    });

    const [isProcessing, setIsProcessing] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<{
        name: string;
        price: string;
        period: string;
        features: { [key: string]: string };
    }>({
        name: "",
        price: "",
        period: "",
        features: {},
    });


    const [loading, setLoading] = useState(true);


       useEffect(() => {
        if (!planId) {
            setLoading(false);
            return;
        }


        const fetchPlan = async () => {
            try {
                const response = await getPlanAllDetails(Number(planId));
                const plan = response; // <-- access the actual plan object

                // Transform API response
                const transformedPlan = {
                    name: plan.plan_name,
                    price: `₹${plan.billing.price}`,
                    period: plan.billing.billing_cycle,
                    features: plan.featureMappings.reduce((acc: any, curr: any) => {
                        acc[curr.feature.feature_name] = curr.feature.description;
                        return acc;
                    }, {}),
                };

                setSelectedPlan(transformedPlan);
            } catch (err) {
                console.error("Failed to fetch plan:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchPlan();
    }, [planId]);



    const handleInputChange = (field: string, value: string) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));

        // Clear error when user starts typing
        if (errors[field]) {
            setErrors((prev) => ({
                ...prev,
                [field]: "",
            }));
        }
    };

    const formatCardNumber = (value: string) => {
        const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
        const matches = v.match(/\d{4,16}/g);
        const match = (matches && matches[0]) || "";
        const parts = [];
        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        if (parts.length) {
            return parts.join(" ");
        } else {
            return v;
        }
    };

    const formatExpiryDate = (value: string) => {
        const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
        if (v.length >= 2) {
            return v.substring(0, 2) + "/" + v.substring(2, 4);
        }
        return v;
    };

    const validateForm = () => {
        const newErrors: { [key: string]: string } = {};

        // Payment validation
        if (!formData.cardNumber.replace(/\s/g, "")) {
            newErrors.cardNumber = "Card number is required";
        } else if (formData.cardNumber.replace(/\s/g, "").length < 13) {
            newErrors.cardNumber = "Card number must be at least 13 digits";
        }

        if (!formData.expiryDate) {
            newErrors.expiryDate = "Expiry date is required";
        } else if (!/^(0[1-9]|1[0-2])\/([0-9]{2})$/.test(formData.expiryDate)) {
            newErrors.expiryDate = "Invalid expiry date format";
        }

        if (!formData.cvv) {
            newErrors.cvv = "CVV is required";
        } else if (formData.cvv.length < 3) {
            newErrors.cvv = "CVV must be at least 3 digits";
        }

        if (!formData.cardHolderName.trim()) {
            newErrors.cardHolderName = "Card holder name is required";
        }

        // Billing validation
        if (!formData.firstName.trim()) {
            newErrors.firstName = "First name is required";
        }

        if (!formData.lastName.trim()) {
            newErrors.lastName = "Last name is required";
        }

        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = "Invalid email format";
        }

        if (!formData.phone.trim()) {
            newErrors.phone = "Phone number is required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsProcessing(true);

        try {
            // 1️⃣ Create the payload for API
            const subscriptionId = localStorage.getItem("subscriptionId");
            if (!subscriptionId) {
                alert("Subscription ID not found. Please try again.");
                setIsProcessing(false);
                return;
            }
            const payload = {
                subscriptionId: Number(subscriptionId), // <-- you need to store subscriptionId when fetching plan or creating subscription
                billingData: {
                    first_name: formData.firstName,
                    last_name: formData.lastName,
                    email: formData.email,
                    phone_number: formData.phone,
                    company_name: formData.company,
                    address_line1: formData.address,
                    address_line2: formData.address,
                    city: formData.city,
                    state: formData.state,
                    zip_code: formData.zipCode,
                    country: formData.country,
                },
                transactionData: {
                    amount: Number(selectedPlan.price.replace("₹", "")),
                    currency: "INR",
                    payment_method: "card",
                    card_last4: formData.cardNumber.slice(-4),
                    card_expiry: formData.expiryDate,
                    card_holder_name: formData.cardHolderName,
                    transaction_status: "Success", // or "Pending" based on your workflow
                },
            };

            // 2️⃣ Call API
            const result = await submitPaymentDetails(payload);

            if (result?.success) {
                toast.success("Payment processed successfully!");
                setShowSuccessModal(true);
                // Optional: call parent callback
                onPaymentSuccess(selectedPlan.name);
            } else {
                toast.error(result?.message || "Payment failed.");
            }
        } catch (error) {
            console.error("Payment submission error:", error);
            toast.error("Failed to process payment.");
        } finally {
            setIsProcessing(false);
        }
    };

    const getPlanColor = (planName: string) => {
        const colors = {
            starter: "bg-blue-50 border-blue-200",
            growth: "bg-green-50 border-green-200",
            pro: "bg-purple-50 border-purple-200",
            enterprise: "bg-orange-50 border-orange-200",
        };
        return (
            colors[planName.toLowerCase() as keyof typeof colors] ||
            "bg-gray-50 border-border"
        );
    };

    const handleModalClose = () => {
        setShowSuccessModal(false);
    };

    const handleProceedToLogin = () => {
        onProceedToLogin();
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <Button
                            variant="ghost"
                            onClick={() => (window.location.href = "/sign-up")}
                            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Pricing
                        </Button>
                    </div>

                    <div className="text-center mt-8">
                        <h1 className="text-4xl font-bold text-gray-900 mb-4">
                            Complete Your Purchase
                        </h1>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                            Secure payment processing with 256-bit SSL encryption
                        </p>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {/* Payment Form */}
                    <div className="lg:col-span-2">
                        <form onSubmit={handleSubmit}>
                            {/* Payment Information */}
                            <Card className="mb-6">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <CreditCard className="h-5 w-5" />
                                        Payment Information
                                    </CardTitle>
                                    <CardDescription>
                                        Enter your payment details securely
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-1 gap-6">
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="cardNumber"
                                                className="text-sm font-medium text-gray-700"
                                            >
                                                Card Number
                                            </Label>
                                            <Input
                                                id="cardNumber"
                                                placeholder="1234 5678 9012 3456"
                                                value={formData.cardNumber}
                                                onChange={(e) =>
                                                    handleInputChange(
                                                        "cardNumber",
                                                        formatCardNumber(e.target.value)
                                                    )
                                                }
                                                maxLength={19}
                                                className={`mt-1 ${errors.cardNumber
                                                    ? "border-red-500"
                                                    : "h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                                    }`}
                                            />
                                            {errors.cardNumber && (
                                                <FieldError className="mt-1">{errors.cardNumber}</FieldError>
                                            )}
                                        </div>

                                        <div className="max-sm:grid-cols-1 grid grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <Label
                                                    htmlFor="expiryDate"
                                                    className="text-sm font-medium text-gray-700"
                                                >
                                                    Expiry Date
                                                </Label>
                                                <Input
                                                    id="expiryDate"
                                                    placeholder="MM/YY"
                                                    value={formData.expiryDate}
                                                    onChange={(e) =>
                                                        handleInputChange(
                                                            "expiryDate",
                                                            formatExpiryDate(e.target.value)
                                                        )
                                                    }
                                                    maxLength={5}
                                                    className={`mt-1 ${errors.expiryDate
                                                        ? "border-red-500"
                                                        : "h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                                        }`}
                                                />
                                                {errors.expiryDate && (
                                                    <FieldError className="mt-1">{errors.expiryDate}</FieldError>
                                                )}
                                            </div>

                                            <div className="space-y-2">
                                                <Label
                                                    htmlFor="cvv"
                                                    className="text-sm font-medium text-gray-700"
                                                >
                                                    CVV
                                                </Label>
                                                <Input
                                                    id="cvv"
                                                    placeholder="123"
                                                    value={formData.cvv}
                                                    onChange={(e) =>
                                                        handleInputChange(
                                                            "cvv",
                                                            e.target.value.replace(/\D/g, "")
                                                        )
                                                    }
                                                    maxLength={4}
                                                    className={`mt-1 ${errors.cvv
                                                        ? "border-red-500"
                                                        : "h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                                        }`}
                                                />
                                                {errors.cvv && (
                                                    <FieldError className="mt-1">{errors.cvv}</FieldError>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="cardHolderName"
                                                className="text-sm font-medium text-gray-700"
                                            >
                                                Card Holder Name
                                            </Label>
                                            <Input
                                                id="cardHolderName"
                                                placeholder="John Doe"
                                                value={formData.cardHolderName}
                                                onChange={(e) =>
                                                    handleInputChange("cardHolderName", e.target.value)
                                                }
                                                className={`mt-1 ${errors.cardHolderName
                                                    ? "border-red-500"
                                                    : "h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                                    }`}
                                            />
                                            {errors.cardHolderName && (
                                                <FieldError className="mt-1">{errors.cardHolderName}</FieldError>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Billing Information */}
                            <Card className="mb-6">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <User className="h-5 w-5" />
                                        Billing Information
                                    </CardTitle>
                                    <CardDescription>Enter your billing details</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="max-sm:grid-cols-1 grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="firstName"
                                                className="text-sm font-medium text-gray-700"
                                            >
                                                First Name
                                            </Label>
                                            <Input
                                                id="firstName"
                                                placeholder="John"
                                                value={formData.firstName}
                                                onChange={(e) =>
                                                    handleInputChange("firstName", e.target.value)
                                                }
                                                className={`mt-1 ${errors.firstName
                                                    ? "border-red-500"
                                                    : "h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                                    }`}
                                            />
                                            {errors.firstName && (
                                                <FieldError className="mt-1">{errors.firstName}</FieldError>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="lastName"
                                                className="text-sm font-medium text-gray-700"
                                            >
                                                Last Name
                                            </Label>
                                            <Input
                                                id="lastName"
                                                placeholder="Doe"
                                                value={formData.lastName}
                                                onChange={(e) =>
                                                    handleInputChange("lastName", e.target.value)
                                                }
                                                className={`mt-1 ${errors.lastName
                                                    ? "border-red-500"
                                                    : "h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                                    }`}
                                            />
                                            {errors.lastName && (
                                                <FieldError className="mt-1">{errors.lastName}</FieldError>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="email"
                                            className="text-sm font-medium text-gray-700"
                                        >
                                            Email Address
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="john@example.com"
                                            value={formData.email}
                                            onChange={(e) =>
                                                handleInputChange("email", e.target.value)
                                            }
                                            className={`mt-1 ${errors.email
                                                ? "border-red-500"
                                                : "h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                                }`}
                                        />
                                        {errors.email && (
                                            <FieldError className="mt-1">{errors.email}</FieldError>
                                        )}
                                    </div>

                                    <div className="max-sm:grid-cols-1 grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label
                                                htmlFor="phone"
                                                className="text-sm font-medium text-gray-700"
                                            >
                                                Phone Number
                                            </Label>
                                            <Input
                                                id="phone"
                                                placeholder="+91 9876543210"
                                                value={formData.phone}
                                                onChange={(e) =>
                                                    handleInputChange("phone", e.target.value)
                                                }
                                                className={`mt-1 ${errors.phone
                                                    ? "border-red-500"
                                                    : "h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                                                    }`}
                                            />
                                            {errors.phone && (
                                                <FieldError className="mt-1">{errors.phone}</FieldError>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                className="w-full py-6 text-lg font-semibold"
                                disabled={isProcessing}
                            >
                                {isProcessing ? (
                                    <div className="flex items-center gap-2">
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                        Processing Payment...
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <Shield className="h-5 w-5" />
                                        Complete Payment
                                    </div>
                                )}
                            </Button>
                        </form>
                    </div>

                    {/* Order Summary */}
                    {selectedPlan && (
                        <div className="lg:col-span-1">
                            <Card className={`sticky top-8 ${getPlanColor(selectedPlan.name)}`}>
                                <CardHeader>
                                    <CardTitle className="text-2xl">Order Summary</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between">
                                        <span className="text-lg font-semibold">
                                            {selectedPlan.name} Plan
                                        </span>
                                        <Badge variant="secondary">{selectedPlan.name}</Badge>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="max-xl:flex-wrap max-xl:gap-2 flex justify-between">
                                            <span className="text-2xl font-bold">{selectedPlan.price}</span>
                                            <span className="text-sm text-gray-600">{selectedPlan.period}</span>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="space-y-3">
                                        <h4 className="font-semibold">What's included:</h4>
                                        <div className="space-y-2">
                                            {Object.keys(selectedPlan.features).map((key) => (
                                                <div key={key} className="flex items-center gap-2">
                                                    <Check className="h-4 w-4 text-green-600" />
                                                    <span className="text-sm">{selectedPlan.features[key]}</span>
                                                </div>
                                            ))}


                                        </div>
                                    </div>
                                    <Separator />

                                    <div className="space-y-2">
                                        <div className="max-xl:flex-wrap max-xl:gap-2 flex justify-between">
                                            <span>Subtotal</span>
                                            <span>{selectedPlan.price}</span>
                                        </div>
                                        <div className="max-xl:flex-wrap max-xl:gap-2 flex justify-between">
                                            <span>Tax (18% GST)</span>
                                            <span>
                                                {selectedPlan.price === "₹0" ? "₹0" :
                                                    selectedPlan.price === "₹999/mo" ? "₹180" :
                                                        selectedPlan.price === "₹2,499/mo" ? "₹450" : "Calculated"}
                                            </span>
                                        </div>
                                        <Separator />
                                        <div className="max-xl:flex-wrap max-xl:gap-2 flex justify-between font-bold text-lg">
                                            <span>Total</span>
                                            <span>
                                                {selectedPlan.price === "₹0" ? "₹0" :
                                                    selectedPlan.price === "₹999/mo" ? "₹1,179/mo" :
                                                        selectedPlan.price === "₹2,499/mo" ? "₹2,949/mo" : "Custom Quote"}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 text-sm text-gray-600 mt-4">
                                        <Shield className="h-4 w-4" />
                                        <span>Secured with 256-bit SSL encryption</span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                </div>

                {/* Payment Success Modal */}
                <PaymentSuccessModal
                    isOpen={showSuccessModal}
                    planName={selectedPlan.name}
                    onClose={handleModalClose}
                    onProceedToLogin={handleProceedToLogin}
                />
            </div>
        </div>
    );
}



function PaymentParamsWrapper({
    onBack,
    onPaymentSuccess,
    onProceedToLogin,
}: PaymentPageContentProps) {
    const searchParams = useSearchParams();
    const planId = searchParams.get("planId");
    const userId = searchParams.get("userId");

    return (
        <PaymentPageContent
            onBack={onBack}
            onPaymentSuccess={onPaymentSuccess}
            onProceedToLogin={onProceedToLogin}
            planId={planId}
            userId={userId}
        />
    );
}


export default function PaymentPage(props: PaymentPageContentProps) {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <PaymentParamsWrapper {...props} />
        </Suspense>
    );
}