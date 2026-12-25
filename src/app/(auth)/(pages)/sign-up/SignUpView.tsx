"use client"


import { useEffect, useState, Suspense } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/(common)/(components)/(models)/card";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { Label } from "@/app/(common)/(components)/(models)/label";
import { Checkbox } from "@/app/(common)/(components)/(models)/checkbox";
import {
  Loader2,
  Check,
  FileText,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { PricingPage } from "../../components/PricingPage";
import { ContactSalesPage } from "../contact-sales/ContactSalesView";
import { PhoneNumberInput } from "@/app/(common)/(components)/(models)/PhoneNumberInput";
import { TermsAndConditionsPage } from "@/app/(common)/(components)/(models)/legal/TermsAndConditionsPage";
import { PrivacyPolicyPage } from "@/app/(common)/(components)/(models)/legal/PrivacyPolicyPage";
import { IndustryType, fetchIndustryTypes } from "../../api/signUpApi";
import { fetchPlansByProduct } from "@/services/subscription/subscriptionApi";
import { RegisterOrganizationPayload } from "@/services/subscription/subscriptionApi";
import { registerOrganization } from "@/services/subscription/subscriptionApi";
import { clearRegistrationState, REGISTRATION_OTP_DEADLINE_PREFIX } from "@/lib/appStorage";
import { useRouter, useSearchParams } from "next/navigation";
import { ShadCNSelect } from "@/app/(common)/(components)/(models)/dropdowns";
import { TextInput } from "@/app/(common)/(components)/(models)/TextInput";
import { RequiredMark } from "@/app/(common)/(components)/(models)/inputs";

interface SignupPageProps {
  onSwitchToLogin?: () => void;
  onSignupSuccess?: (email: string) => void;
}

function SignupPageContent({
  onSwitchToLogin,
  onSignupSuccess,
}: SignupPageProps) {

  const [firstName, setFirstName] = useState("");
  const [firstNameError, setFirstNameError] = useState("");
  const [lastName, setLastName] = useState("");
  const [lastNameError, setLastNameError] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyNameError, setCompanyNameError] = useState("");
  const [companyEmail, setCompanyEmail] = useState("");
  const [industryType, setIndustryType] = useState();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [showPricing, setShowPricing] = useState(
    () => searchParams?.get("pricing") === "true",
  );

  useEffect(() => {
    // Follow the URL in both directions: header "Pricing" -> ?pricing=true,
    // header "Sign up" -> /sign-up (back to the registration form).
    const wantsPricing = searchParams?.get("pricing") === "true";
    setShowPricing(wantsPricing);
    if (wantsPricing) setShowContactSales(false);
  }, [searchParams]);

  const [showContactSales, setShowContactSales] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [plan, setPlan] = useState<any>(null);
  const [isPlanLoading, setIsPlanLoading] = useState(true);
  const [isLoading, setIsLoading] = useState<any>(false);
  const [industryId, setIndustryId] = useState<string>("");
  const [industryName, setIndustryName] = useState<string>("");

  const [industries, setIndustries] = useState<IndustryType[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    const getIndustries = async () => {
      try {
        const industryList = await fetchIndustryTypes();
        setIndustries(industryList);
      } catch (error: any) {
        toast.error(error.message || "Failed to fetch industry types.");
      }
    };

    getIndustries();
  }, []);



  // Mock database of existing emails for demonstration
  const existingEmails = [
    "admin@company.com",
    "contact@business.com",
    "info@organization.com",
    "support@enterprise.com",
    "hello@startup.com",
  ];


  const isFormValid =
    firstName.trim() !== "" &&
    lastName.trim() !== "" &&
    companyName.trim() !== "" &&
    companyEmail.trim() !== "" &&
    industryId !== "" &&
    // phoneNumber &&
    agreeToTerms &&
    !emailError &&
    !firstNameError &&
    !lastNameError &&
    !companyNameError;

  const isValidEmailFormat = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validateEmail = (email: string) => {
    if (!email) {
      setEmailError("");
      return;
    }

    if (!isValidEmailFormat(email)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    // Check if email already exists
    if (existingEmails.includes(email.toLowerCase())) {
      setEmailError(
        "This email address is already registered. Please use a different email or try signing in."
      );
    } else {
      setEmailError("");
    }
  };
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;
    setCompanyEmail(email);
    validateEmail(email);
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setIsLoading(true);

    // Normalize stale or invalid values (including the literal "undefined")
    // before they are used by registration and the subsequent OTP flow.
    // `plan` is the HRMS plan shown on this page; it was read from Billing.
    const normalizedPlanId = Number(selectedPlan?.plan_id ?? plan?.plan_id);
    if (!Number.isInteger(normalizedPlanId) || normalizedPlanId <= 0) {
      toast.error("No HRMS plan is available right now. Please try again later.");
      setIsLoading(false);
      return;
    }

    const planTrial = selectedPlan?.set_trial ?? plan?.set_trial;
    const normalizedPlanTrial = typeof planTrial === "boolean" ? planTrial : true;

    localStorage.setItem("selectedPlanId", String(normalizedPlanId));
    localStorage.setItem("selectedPlanTrial", String(normalizedPlanTrial));

    if (!localStorage.getItem("paymentMode")) {
      localStorage.setItem("paymentMode", "offline"); // default payment mode
    }

    const selectedPlanId = normalizedPlanId;

    try {
      const payload: RegisterOrganizationPayload = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        companyName: companyName.trim(),
        businessEmail: companyEmail.trim(),
        phoneNumber,
        industryId,
        industryName, // optional
        selectedPlanId,
      };

      // NA-2958: never carry a user id of an earlier attempt into this one
      clearRegistrationState();

      const response = await registerOrganization(payload);

      if (process.env.NODE_ENV !== "production") {
        console.log("Register Response", response);
      }

      const newUserId = Number(response?.data?.userId);

      if (response.statusCode === 200 && response.data && Number.isInteger(newUserId) && newUserId > 0) {
        // save email & user details safely — ONLY the id this response returned
        localStorage.setItem("registeredEmail", companyEmail);
        localStorage.setItem("registeredPhoneNumber", phoneNumber);
        localStorage.setItem("userId", String(newUserId));
        if (response.data.schema) localStorage.setItem("schema", String(response.data.schema));
        if (response.data.subscriptionId !== undefined && response.data.subscriptionId !== null) {
          localStorage.setItem("subscriptionId", String(response.data.subscriptionId));
        }
        // The OTP just sent is valid for 5 minutes: remember its deadline so the
        // verify page can count down even if the status endpoint is unavailable.
        try {
          sessionStorage.setItem(
            `${REGISTRATION_OTP_DEADLINE_PREFIX}${newUserId}`,
            String(Date.now() + 5 * 60 * 1000),
          );
        } catch {
          /* ignore */
        }
        toast(response.message);

        // redirect to verify email page
        window.location.href = "/verify-email-otp";
      } else if (response.statusCode === 200) {
        // 200 without a usable user id: don't go to the OTP page with nothing
        toast.error("Registration succeeded but no user id was returned. Please try again.");
      } else {
        toast(response.message || "Something went wrong!");
      }
    } catch (error: any) {
      console.error("Error during registration:", error);
      // Axios/fetch error handling
      const serverMessage =
        error?.response?.data?.message || // for Axios
        error?.message || // fallback for fetch
        "Failed to register organization";

      toast(serverMessage);
    } finally {
      setIsLoading(false);
    }
  };



  const handleShowPricing = () => {
    setShowPricing(true);
    router.push("/sign-up?pricing=true");
  };

  const handleBackToSignup = (plan?: any) => {
    setShowPricing(false); // show the signup form
    if (searchParams?.get("pricing") === "true") {
      router.replace("/sign-up");
    }
    const planId = Number(plan?.plan_id);
    if (Number.isInteger(planId) && planId > 0) {
      setSelectedPlan(plan); // store the selected plan in state
      localStorage.setItem("selectedPlanId", String(planId));
      localStorage.setItem(
        "selectedPlanTrial",
        String(typeof plan?.set_trial === "boolean" ? plan.set_trial : true),
      );
    } else {
      setSelectedPlan(null);
    }
  };


  const handleShowContactSales = () => {
    setShowContactSales(true);
  };

  const handleBackToPricing = () => {
    setShowContactSales(false);
    setShowPricing(true);
  };


  const handleBackToSignIn = () => {
    window.location.href = `/sign-in`;
  };

  const handleSelectPlan = (planType: string) => {
    // Handle plan selection logic here (for Enterprise plan)
    // You could redirect to contact sales or show a success message
    alert(
      `You selected the ${planType} plan! This would redirect to contact sales.`
    );
  };

  if (showContactSales) {
    return <ContactSalesPage onBack={handleBackToPricing} />;
  }

  const handleShowTerms = () => {
    setShowTerms(true);
  };

  const handleShowPrivacyPolicy = () => {
    setShowPrivacyPolicy(true);
  };

  const handleBackToSignupFromTerms = () => {
    setShowTerms(false);
  };

  const handleBackToSignupFromPrivacy = () => {
    setShowPrivacyPolicy(false);
  };

  useEffect(() => {
    if (showPricing || showContactSales) {
      return;
    }

    let isCurrent = true;
    const fetchPlan = async () => {
      try {
        const selectedPlanId = localStorage.getItem("selectedPlanId");
        const availablePlans = await fetchPlansByProduct();
        // A plan id stored by an earlier visit may not exist any more.
        const selectedPlan =
          availablePlans.find(
            (item: any) => Number(item.plan_id) === Number(selectedPlanId),
          ) ??
          availablePlans.find((item: any) => item.set_trial) ??
          availablePlans[0];
        if (isCurrent && selectedPlan) {
          setPlan(selectedPlan);
        }
      } finally {
        if (isCurrent) {
          setIsPlanLoading(false);
        }
      }
    };
    fetchPlan();
    return () => {
      isCurrent = false;
    };
  }, [showPricing, showContactSales]);

  // Pricing is independent of the signup card's selected-plan details API.
  // Render it before the signup-only loading guard so a billing API outage
  // cannot blank the Choose Plan screen after returning from Contact Sales.
  if (showPricing) {
    return (
      <PricingPage
        onBack={handleBackToSignup}
        onSelectPlan={handleSelectPlan}
        onShowContactSales={handleShowContactSales}
      />
    );
  }

  if (isPlanLoading) {
    return <p className="text-center text-gray-500">Loading plan...</p>;
  }

  // If showing terms page, render it instead of other components
  if (showTerms) {
    return <TermsAndConditionsPage onBack={handleBackToSignupFromTerms} />;
  }

  // If showing privacy policy page, render it instead of other components
  if (showPrivacyPolicy) {
    return <PrivacyPolicyPage onBack={handleBackToSignupFromPrivacy} />;
  }

  // If showing contact sales page, render it instead of other components
  if (showContactSales) {
    return <ContactSalesPage onBack={handleBackToPricing} />;
  }


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="container mx-auto px-4 py-8 pt-[30px] pr-[14px] pb-[15px] pl-[14px]">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-3 text-[28px]">
            Register Your Organization
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto text-[14px]">
            Start managing your organization with Norbik HRMS
          </p>
        </div>

        {/* Main Content - Two Cards Side by Side */}
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-[400px_1fr] gap-8 items-start">

            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 shadow-xl relative overflow-hidden h-fit">
              <CardHeader className="text-center pb-[5px] pt-[21px] pr-[21px] pl-[21px]">
                <div className="mb-2">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 rounded-full mb-2">
                    <Star className="h-6 w-6 text-white" />
                  </div>
                </div>

                {/* Plan Name */}
                <CardTitle className="text-2xl font-bold text-gray-900">
                  {plan?.plan_name}
                </CardTitle>

                {/* Plan Description */}
                <CardDescription className="text-gray-600">
                  {plan?.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="px-5 py-[0px] px-[17px] pt-[0px] pr-[17px] pb-[5px] pl-[17px]">
                <div className="space-y-3 mb-4">
                  {/* Employees */}
                  {plan?.featureMappings
                    ?.filter((f: any) => f.feature.feature_name.toLowerCase().includes("user"))
                    .map((f: any) => (
                      <div
                        key={f.mapping_id}
                        className="flex items-center p-3 bg-white rounded-lg shadow-sm"
                      >
                        <div className="inline-flex items-center justify-center w-8 h-8 bg-purple-100 rounded-full mr-3">
                          <FileText className="h-4 w-4 text-purple-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 text-sm">
                            Up to {f.feature_value} Users
                          </h3>
                          <p className="text-xs text-gray-600">Up to {plan?.featureMappings.find((m: any) => m.feature.feature_name.toLowerCase().includes("user"))?.feature_value} users</p>
                        </div>
                      </div>
                    ))}
                </div>

                {/* Features List */}
                <div className="bg-white rounded-lg p-3 shadow-sm">
                  <h4 className="font-semibold text-gray-900 mb-2 text-sm">
                    What's included:
                  </h4>
                  <div className="grid grid-cols-1 gap-1">
                    {plan?.featureMappings
                      ?.filter(
                        (f: any, index: number, self: any[]) =>
                          f?.feature?.feature_display_name &&
                          index ===
                          self.findIndex(
                            (item: any) =>
                              item?.feature?.feature_display_name ===
                              f?.feature?.feature_display_name
                          )
                      )
                      ?.slice(0, 9)
                      ?.map((f: any) => (
                        <div
                          key={f.mapping_id}
                          className="flex items-center space-x-2"
                        >
                          <Check className="h-3 w-3 text-green-600 flex-shrink-0" />

                          <span className="text-xs text-gray-700">
                            {f.feature.feature_display_name}
                          </span>
                        </div>
                      ))}
                  </div>

                </div>

                {/* Billing */}

                {/* Contact Sales Button */}
                <div className="mt-4 text-center">
                  <Button
                    variant="default"
                    size="sm"
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                    onClick={handleShowPricing}
                  >
                    Choose Plan
                  </Button>
                  <p className="text-xs text-gray-600 mt-2">
                    Contact our sales team for custom pricing
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Registration Form Card */}
            <Card className="bg-white shadow-2xl py-3.5 border-0 h-full">
              <CardHeader className="text-center pb-5">
                <CardTitle className="text-3xl font-bold text-gray-900 text-[24px]">
                  Get Started Today
                </CardTitle>
                <CardDescription className="text-gray-600 text-lg text-[14px]">
                  Fill out the form below to create your organization account
                </CardDescription>
              </CardHeader>
              <CardContent className="px-6 pb-7 bg-white">
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Name Fields */}
                  <div className="max-sm:grid-cols-1 grid grid-cols-2 gap-3">
                    <TextInput
                      id="firstName"
                      label="First Name"
                      placeholder="John"
                      value={firstName}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFirstName(value);
                        if (
                          value &&
                          !/^[A-Za-z\s\-']*[A-Za-z][A-Za-z\s\-']*$/.test(value)
                        ) {
                          setFirstNameError(
                            "First name must contain at least one letter and can only contain letters, spaces, hyphens, and apostrophes."
                          );
                        } else {
                          setFirstNameError("");
                        }
                      }}
                      required
                      minLength={2}
                      maxLength={50}
                      inputPreset="name"
                      title="First name must contain at least one letter and can only contain letters, spaces, hyphens, and apostrophes."
                      error={firstNameError}
                      disabled={isLoading}
                    />

                    <TextInput
                      id="lastName"
                      label="Last Name"
                      placeholder="Doe"
                      value={lastName}
                      onChange={(e) => {
                        const value = e.target.value;
                        setLastName(value);
                        if (
                          value &&
                          !/^[A-Za-z\s\-']*[A-Za-z][A-Za-z\s\-']*$/.test(value)
                        ) {
                          setLastNameError(
                            "Last name must contain at least one letter and can only contain letters, spaces, hyphens, and apostrophes."
                          );
                        } else {
                          setLastNameError("");
                        }
                      }}
                      required
                      minLength={2}
                      maxLength={50}
                      inputPreset="name"
                      title="Last name must contain at least one letter and can only contain letters, spaces, hyphens, and apostrophes."
                      error={lastNameError}
                      disabled={isLoading}
                    />
                  </div>

                  {/* Company Name */}
                  <TextInput
                    id="companyName"
                    label="Company Name"
                    placeholder="Acme Corporation"
                    value={companyName}
                    onChange={(e) => {
                      const value = e.target.value;
                      setCompanyName(value);
                      if (
                        value &&
                        !/^[A-Za-z0-9\s&.,'()/-]*[A-Za-z][A-Za-z0-9\s&.,'()/-]*$/.test(value)
                      ) {
                        setCompanyNameError(
                          "Company name must contain at least one letter and cannot consist only of digits, symbols, or spaces."
                        );
                      } else {
                        setCompanyNameError("");
                      }
                    }}
                    required
                    minLength={2}
                    maxLength={100}
                    inputPreset="company"
                    disabled={isLoading}
                    error={companyNameError}
                    tooltip="Please fill it carefully it can't be change later"
                  />

                  {/* Company Email */}
                  <TextInput
                    id="companyEmail"
                    label="Company Email"
                    type="email"
                    placeholder="admin@company.com"
                    value={companyEmail}
                    onChange={handleEmailChange}
                    required
                    minLength={5}
                    maxLength={254}
                    inputPreset="email"
                    title="Please enter a valid email address (e.g. admin@company.com)."
                    disabled={isLoading}
                    error={emailError}
                    errorIcon={
                      <svg
                        className="w-4 h-4 flex-shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                    }
                  />

                  {/* Industry Type */}
                  <div className="space-y-1">
                    <Label
                      htmlFor="industryType"
                      className="text-sm font-semibold  text-gray-900 "
                    >
                      Industry Type <RequiredMark />
                    </Label>

                    <ShadCNSelect
                      value={
                        industryId
                          ? {
                            value: industryId,
                            label:
                              industries.find((i) => i.industryId.toString() === industryId)
                                ?.industryName || "",
                          }
                          : null
                      }
                      onChange={(option: any) => {
                        if (!option) return;

                        setIndustryId(option.value);

                        const selected = industries.find(
                          (i) => i.industryId.toString() === option.value
                        );

                        setIndustryName(selected ? selected.industryName : "");
                      }}
                      options={industries.map((industry) => ({
                        value: industry.industryId.toString(),
                        label: industry.industryName,
                      }))}
                      placeholder="Select your industry"
                      creatable={false}
                      multi={false}
                      className="h-9  !bg-white w-full border !border-gray-300 rounded-md"
                      isDisabled={isLoading}
                    />

                  </div>

                  {/* Phone Number */}
                  <div className="space-y-1">
                    <Label htmlFor="phoneNumber" className="text-sm font-semibold  text-gray-900 ">
                      Phone Number
                    </Label>

                    <PhoneNumberInput
                      value={phoneNumber}
                      onChange={(value: string) => {
                        setPhoneNumber(value);
                        setValidationError(null);
                      }}
                      placeholder="Enter phone number"
                      disabled={isLoading}
                      className=" !bg-white !border-gray-300 focus:border-primary focus:ring-primary"
                      defaultCountry="IN"
                    />

                    {validationError && (
                      <p className="text-sm text-red-600 mt-1">{validationError}</p>
                    )}
                  </div>
                  {/* Terms and Conditions */}
                  <div className="flex items-start space-x-3 pt-2 bg-white">
                    <Checkbox
                      id="terms"
                      checked={agreeToTerms}
                      onCheckedChange={(checked) => setAgreeToTerms(!!checked)}
                      disabled={isLoading}
                      className="mt-1"
                    />
                    <Label htmlFor="terms" className="text-sm leading-5  text-gray-900">
                      I agree to{" "}
                      <button
                        type="button"
                        className="text-blue-600 hover:underline font-medium"
                        onClick={handleShowTerms}
                        tabIndex={-1}
                      >
                        Terms & Conditions
                      </button>{" "}
                      and{" "}
                      <button
                        type="button"
                        className="text-blue-600 hover:underline font-medium"
                        onClick={handleShowPrivacyPolicy}
                        tabIndex={-1}
                      >
                        Privacy Policy
                      </button>
                    </Label>
                  </div>

                  <div className="pt-3">

                    <Button
                      type="submit"
                      className="w-full h-10 font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg"
                      disabled={!isFormValid || isLoading}
                      onClick={() => {
                        const planId = Number(selectedPlan?.plan_id);
                        if (
                          Number.isInteger(planId) &&
                          planId > 0 &&
                          typeof selectedPlan?.set_trial === "boolean"
                        ) {
                          // Save plan info to localStorage
                          localStorage.setItem("selectedPlanId", String(planId));
                          localStorage.setItem("selectedPlanTrial", String(selectedPlan.set_trial));
                        }
                      }}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Setting up your account...
                        </>
                      ) : selectedPlan?.set_trial ? (
                        "Setting up your account"
                      ) : (
                        "Setting up your account"
                      )}
                    </Button>



                  </div>
                </form>

                <div className="mt-2 text-center text-sm text-gray-600">
                  <p>
                    Already have an account?{" "}
                    <button
                      className="text-blue-600 hover:underline font-medium"
                      onClick={handleBackToSignIn}
                      disabled={isLoading}
                    >
                      Sign in
                    </button>
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-10 text-center text-sm text-gray-500">
          <p>© 2026 Norbik HRMS. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}


export default function SignupPage(props: SignupPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-gray-500">Loading...</p>
        </div>
      }
    >
      <SignupPageContent {...props} />
    </Suspense>
  );
}
