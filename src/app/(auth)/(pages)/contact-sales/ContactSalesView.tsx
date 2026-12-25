"use client";

import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/(common)/(components)/(models)/card";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { Label } from "@/app/(common)/(components)/(models)/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/(common)/(components)/(models)/select";
import { Textarea } from "@/app/(common)/(components)/(models)/textarea";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle,
  Clock,
  Layers,
  Loader2,
  Mail,
  MessageSquare,
  Package,
  Phone,
  Send,
  Star,
} from "lucide-react";
import { useEffect, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  getOrganizationDetails,
  sendEnquiryMail,
} from "@/services/subscription/subscriptionApi";
import { IndustryType, fetchIndustryTypes } from "../../api/signUpApi";
import { ContactSuccessModal } from "../../components/ContactSuccessModal";
import { PhoneNumberInput } from "@/app/(common)/(components)/(models)/PhoneNumberInput";
import { RequiredMark, FieldError } from "@/app/(common)/(components)/(models)/inputs";
interface ContactSalesPageProps {
  onBack?: () => void;
}

export default function ContactSalesPage({ onBack }: ContactSalesPageProps) {
  const router = useRouter();

  const handleBackToPricing = () => {
    if (onBack) {
      onBack();
    } else {
      router.push("/sign-up?pricing=true");
    }
  };
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    jobTitle: "",
    companySize: "",
    industry: "",
    budget: "",
    timeline: "",
    requirements: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [industryType, setIndustryType] = useState();
  const [industries, setIndustries] = useState<IndustryType[]>([]);

  const searchParams = useSearchParams();

  const planName = searchParams.get("plan");

  useEffect(() => {
    const getIndustries = async () => {
      try {
        const industryList = await fetchIndustryTypes();
        setIndustries(industryList); // should be [{industryId, industryName}]
      } catch (error: any) {
        toast.error(error.message || "Failed to fetch industry types.");
      }
    };
    getIndustries();
  }, []);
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

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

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

    if (!formData.company.trim()) {
      newErrors.company = "Company name is required";
    }

    if (!formData.companySize) {
      newErrors.companySize = "Company size is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const payload = {
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        company_name: formData.company,
        job_title: formData.jobTitle,
        message: formData.message,
        status: "Pending",
        is_active: true,
        is_deleted: false,

        company_size_id: Number(formData.companySize),
        industry_id: Number(formData.industry),
        budget_range_id: Number(formData.budget),
        implementation_timeline_id: Number(formData.timeline),

        company_size_value:
          companySizes.find((s) => s.id === Number(formData.companySize))
            ?.value || "",
        industry_value:
          industries.find((i) => i.industryId === Number(formData.industry))
            ?.industryName || "",
        budget_range_value:
          budgetstatuses.find((b) => b.id === Number(formData.budget))?.value ||
          "",
        implementation_timeline_value:
          timelines.find((t) => t.id === Number(formData.timeline))?.value ||
          "",
      };
      const result = await sendEnquiryMail(payload);

      if (result.success) {
        setShowSuccessModal(true);
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error("Submission failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const companySizes = [
    { id: 1, value: "1-10 employees" },
    { id: 2, value: "11-50 employees" },
    { id: 3, value: "51-200 employees" },
    { id: 4, value: "201-500 employees" },
    { id: 5, value: "501-1000 employees" },
    { id: 6, value: "1000+ employees" },
  ];

  const budgetstatuses = [
    { id: 1, value: "Approved" },
    { id: 2, value: "Pending" },
    { id: 3, value: "Not Allocated" },
    { id: 4, value: "Flexible" },
    { id: 5, value: "Unknown" },
  ];
  const timelines = [
    { id: 1, value: "Immediate (within 1 month)" },
    { id: 2, value: "Short-term (1-3 months)" },
    { id: 3, value: "Medium-term (3-6 months)" },
    { id: 4, value: "Long-term (6+ months)" },
    { id: 5, value: "Just exploring options" },
  ];

  const [organizationDetails, setOrganizationDetails] = useState<any>(null);

  useEffect(() => {
    const fetchOrganizationDetails = async () => {
      const data = await getOrganizationDetails();

      if (data) {
        setOrganizationDetails(data);
      }
    };

    fetchOrganizationDetails();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="container mx-auto px-3 py-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={handleBackToPricing}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Pricing
            </Button>
          </div>

          <div className="text-center mt-4">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Contact Our Sales Team
            </h1>
            <p className="text-base text-gray-600 max-w-2xl mx-auto">
              Let's discuss how Norbik HRMS can transform your organization's
              HR management. Our experts are ready to create a customized
              solution for your needs.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card className="shadow-xl border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <MessageSquare className="h-6 w-6 text-blue-600" />
                  Tell Us About Your Needs
                </CardTitle>
                <CardDescription className="text-lg">
                  Fill out this form and our sales team will contact you within
                  24 hours
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Personal Information Section */}
                  <div className="space-y-4">
                    <div className="border-b border-border pb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Personal Information
                      </h3>
                      <p className="text-sm text-gray-600">
                        Tell us about yourself
                      </p>
                    </div>

                    <div className="max-sm:grid-cols-1 grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label
                          htmlFor="firstName"
                          className="text-sm font-medium text-gray-700"
                        >
                          First Name <RequiredMark />
                        </Label>
                        <Input
                          id="firstName"
                          placeholder="John"
                          value={formData.firstName}
                          onChange={(e) =>
                            handleInputChange(
                              "firstName",
                              e.target.value.replace(/[^a-zA-Z]/g, ""),
                            )
                          }
                          className={`mt-1 ${errors.firstName ? "border-red-500" : "h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"}`}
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
                          Last Name <RequiredMark />
                        </Label>
                        <Input
                          id="lastName"
                          placeholder="Doe"
                          value={formData.lastName}
                          onChange={(e) =>
                            handleInputChange(
                              "lastName",
                              e.target.value.replace(/[^a-zA-Z]/g, ""),
                            )
                          }
                          className={`mt-1 ${errors.lastName ? "border-red-500" : "h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"}`}
                        />
                        {errors.lastName && (
                          <FieldError className="mt-1">{errors.lastName}</FieldError>
                        )}
                      </div>
                    <div className="space-y-2">
  <Label
    htmlFor="phone"
    className="text-sm font-medium text-gray-700"
  >
    Phone Number <RequiredMark />
  </Label>

  <PhoneNumberInput
    value={formData.phone}
    onChange={(value) => handleInputChange("phone", value)}
    placeholder="Phone number"
    className={`mt-1 h-9 ${
      errors.phone
        ? "border-red-500"
        : " border-border focus:border-primary focus:ring-1 focus:ring-primary"
    }`}
    defaultCountry="IN"
  />

  {errors.phone && (
    <FieldError className="mt-1">{errors.phone}</FieldError>
  )}
</div>
                    </div>

                    <div className="max-sm:grid-cols-1 grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label
                          htmlFor="email"
                          className="text-sm font-medium text-gray-700"
                        >
                          Email Address <RequiredMark />
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="john@company.com"
                          value={formData.email}
                          onChange={(e) =>
                            handleInputChange("email", e.target.value)
                          }
                          className={`mt-1 ${errors.email ? "border-red-500" : "h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"}`}
                        />
                        {errors.email && (
                          <FieldError className="mt-1">{errors.email}</FieldError>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="jobTitle"
                          className="text-sm font-medium text-gray-700"
                        >
                          Job Title
                        </Label>
                        <Input
                          id="jobTitle"
                          placeholder="IT Manager"
                          value={formData.jobTitle}
                          onChange={(e) =>
                            handleInputChange("jobTitle", e.target.value)
                          }
                          className="mt-1 h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Company Information Section */}
                  <div className="space-y-4">
                    <div className="border-b border-border pb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Company Information
                      </h3>
                      <p className="text-sm text-gray-600">
                        Details about your organization
                      </p>
                    </div>

                    <div className="max-sm:grid-cols-1 grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label
                          htmlFor="company"
                          className="text-sm font-medium text-gray-700"
                        >
                          Company Name <RequiredMark />
                        </Label>
                        <Input
                          id="company"
                          placeholder="Acme Corporation"
                          value={formData.company}
                          onChange={(e) =>
                            handleInputChange(
                              "company",
                              e.target.value.replace(/[^a-zA-Z ]/g, ""),
                            )
                          }
                          className={`mt-1 ${errors.company ? "border-red-500" : "h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"}`}
                        />
                        {errors.company && (
                          <FieldError className="mt-1">{errors.company}</FieldError>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="industry"
                          className="text-sm font-medium text-gray-700"
                        >
                          Industry
                        </Label>
                        <Select
                          value={formData.industry}
                          onValueChange={(value) =>
                            handleInputChange("industry", value)
                          }
                        >
                          <SelectTrigger className="mt-1 h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary">
                            <SelectValue placeholder="Select industry" />
                          </SelectTrigger>
                          <SelectContent>
                            {industries.map((industry) => (
                              <SelectItem
                                key={industry.industryId}
                                value={String(industry.industryId)}
                              >
                                {industry.industryName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="companySize"
                          className="text-sm font-medium text-gray-700"
                        >
                          Company Size <RequiredMark />
                        </Label>
                        <Select
                          value={formData.companySize}
                          onValueChange={(value) =>
                            handleInputChange("companySize", value)
                          }
                        >
                          <SelectTrigger
                            className={`mt-1 ${
                              errors.companySize
                                ? "border-red-500"
                                : "h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                            }`}
                          >
                            <SelectValue placeholder="Select company size" />
                          </SelectTrigger>
                          <SelectContent>
                            {companySizes.map((size) => (
                              <SelectItem key={size.id} value={String(size.id)}>
                                {size.value}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors.companySize && (
                          <FieldError className="mt-1">{errors.companySize}</FieldError>
                        )}
                      </div>
                    </div>

                    <div className="max-sm:grid-cols-1 grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label
                          htmlFor="budget"
                          className="text-sm font-medium text-gray-700"
                        >
                          Budget Status
                        </Label>
                        <Select
                          value={formData.budget}
                          onValueChange={(value) =>
                            handleInputChange("budget", value)
                          }
                        >
                          <SelectTrigger className="mt-1 h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary">
                            <SelectValue placeholder="Select budget status" />
                          </SelectTrigger>
                          <SelectContent>
                            {budgetstatuses.map((budget) => (
                              <SelectItem
                                key={budget.id}
                                value={String(budget.id)}
                              >
                                {budget.value}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="timeline"
                          className="text-sm font-medium text-gray-700"
                        >
                          Implementation Timeline
                        </Label>
                        <Select
                          value={formData.timeline}
                          onValueChange={(value) =>
                            handleInputChange("timeline", value)
                          }
                        >
                          <SelectTrigger className="mt-1 h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary">
                            <SelectValue placeholder="Select timeline" />
                          </SelectTrigger>
                          <SelectContent>
                            {timelines.map((t) => (
                              <SelectItem key={t.id} value={String(t.id)}>
                                {t.value}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Project Information Section */}
                  <div className="space-y-4">

                    <div className="space-y-2">
                      <Label
                        htmlFor="message"
                        className="text-sm font-medium text-gray-700"
                      >
                        Additional Message
                      </Label>
                      <Textarea
                        id="message"
                        placeholder="Any additional information or questions..."
                        value={formData.message}
                        onChange={(e) =>
                          handleInputChange("message", e.target.value)
                        }
                        className="mt-1 min-h-[100px] h-9 border border-border focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full py-6 text-lg font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Submitting Request...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Send className="h-5 w-5" />
                        Send Request to Sales Team
                      </div>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Contact Information & Team */}
          <div className="space-y-6">
            {/* Plan Information */}
            <Card className="shadow-xl border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="h-5 w-5 text-blue-600" />
                  Plan Information
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Product */}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Package className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold">Product Name</p>
                    <p className="text-sm text-gray-600">Norbik HRMS</p>
                  </div>
                </div>

                {/* Plan */}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <BadgeCheck className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold">Plan Name</p>
                    <p className="text-sm text-gray-600">{planName}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card className="shadow-xl border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-blue-600" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Phone className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold">Phone</p>
                    <p className="text-sm text-gray-600">
                      {organizationDetails?.supportPhone || "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <Mail className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold">Email</p>
                    <p className="text-sm text-gray-600">
                      {organizationDetails?.supportEmail || "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                    <Clock className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-semibold">Business Hours</p>
                    <p className="text-sm text-gray-600">
                      {organizationDetails?.workingHours || "-"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sales Team */}

            {/* Why Choose Us */}
            <Card className="shadow-xl border-0 bg-gradient-to-br from-blue-50 to-cyan-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  Why Choose Norbik HRMS?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    "24/7 Customer Support",
                    "99.9% Uptime Guarantee",
                    "Enterprise-grade Security",
                    "Custom Implementation",
                    "Dedicated Account Manager",
                    "Free Training & Onboarding",
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Success Modal */}
        <ContactSuccessModal
          isOpen={showSuccessModal}
          onClose={() => setShowSuccessModal(false)}
          onBackToPricing={handleBackToPricing}
          supportPhone={organizationDetails?.supportPhone}
          supportEmail={organizationDetails?.supportEmail}
        />
      </div>
    </div>
  );
}

export { ContactSalesPage };

