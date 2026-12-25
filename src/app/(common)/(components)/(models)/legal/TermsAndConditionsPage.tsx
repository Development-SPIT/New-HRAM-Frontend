import { getOrganizationDetails } from "@/services/subscription/subscriptionApi"; // Update the import path
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  FileText,
  Shield,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { Card, CardContent } from "@/app/(common)/(components)/(models)/card";
import { Separator } from "@/app/(common)/(components)/(models)/separator";
import { Logo } from "@/app/(common)/(components)/Logo";
interface TermsAndConditionsPageProps {
  onBack: () => void;
}

export function TermsAndConditionsPage({
  onBack,
}: TermsAndConditionsPageProps) {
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 dark:from-blue-950/30 via-white dark:via-gray-900 to-cyan-50 dark:to-cyan-950/30">
      <Logo hidden />

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <Button
            onClick={onBack}
            className="mb-4 bg-primary hover:bg-primary/90"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
              <FileText className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Terms & Conditions
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              Norbik HRMS
            </p>
            <div className="flex items-center justify-center mt-4 text-sm text-gray-500 dark:text-gray-400">
              <Calendar className="h-4 w-4 mr-2" />
              Last updated: January 7, 2026
            </div>
          </div>
        </div>

        {/* Terms Content */}
        <Card className="shadow-lg">
          <CardContent className="p-8">
            <div className="prose max-w-none">
              {/* Introduction */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  1. Introduction
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  Welcome to Norbik HRMS ("we," "our," or
                  "us"). These Terms and Conditions ("Terms") govern your use of
                  our HR management software platform, including all related
                  services, features, and applications (collectively, the
                  "Service").
                </p>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  By accessing or using our Service, you agree to be bound by
                  these Terms. If you disagree with any part of these terms,
                  then you may not access the Service.
                </p>
              </section>

              <Separator className="my-8" />

              {/* Acceptance of Terms */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  2. Acceptance of Terms
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  By creating an account or using our Service, you acknowledge
                  that you have read, understood, and agree to be bound by these
                  Terms and our Privacy Policy. These Terms apply to all
                  visitors, users, and others who access or use the Service.
                </p>
                <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex items-start">
                  <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mr-3 mt-0.5 flex-shrink-0" />
                  <p className="text-amber-800 dark:text-amber-300 text-sm">
                    If you are entering into these Terms on behalf of a company
                    or other legal entity, you represent that you have the
                    authority to bind such entity to these Terms.
                  </p>
                </div>
              </section>

              <Separator className="my-8" />

              {/* Service Description */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  3. Service Description
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  Norbik HRMS provides cloud-based software
                  solutions for asset tracking, inventory management,
                  maintenance scheduling, and related business operations. Our
                  Service includes:
                </p>
                <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 ml-4">
                  <li>Asset tracking and inventory management tools</li>
                  <li>Maintenance scheduling and work order management</li>
                  <li>Reporting and analytics features</li>
                  <li>User management and access controls</li>
                  <li>Integration capabilities with third-party systems</li>
                  <li>Mobile applications for field operations</li>
                </ul>
              </section>

              <Separator className="my-8" />

              {/* User Accounts */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  4. User Accounts
                </h2>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">
                  4.1 Account Creation
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  To access certain features of our Service, you must register
                  for an account. You agree to provide accurate, current, and
                  complete information during the registration process and to
                  update such information to keep it accurate, current, and
                  complete.
                </p>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">
                  4.2 Account Security
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  You are responsible for safeguarding the password and all
                  activities that occur under your account. You agree to notify
                  us immediately of any unauthorized use of your account or any
                  other breach of security.
                </p>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">
                  4.3 Account Termination
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  We reserve the right to suspend or terminate your account if
                  you violate these Terms or engage in activities that may harm
                  our Service or other users.
                </p>
              </section>

              <Separator className="my-8" />

              {/* Subscription and Billing */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  5. Subscription and Billing
                </h2>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">
                  5.1 Subscription Plans
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  We offer various subscription plans with different features
                  and usage limits. Your subscription will automatically renew
                  at the end of each billing period unless cancelled.
                </p>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">
                  5.2 Payment Terms
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  Subscription fees are billed in advance on a monthly or annual
                  basis. All fees are non-refundable except as required by law
                  or as specifically permitted in these Terms.
                </p>
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">
                  5.3 Free Trial
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  We may offer a free trial period for new users. During the
                  trial period, you have access to the Service with certain
                  limitations. The trial will automatically convert to a paid
                  subscription unless cancelled.
                </p>
              </section>

              <Separator className="my-8" />

              {/* Acceptable Use */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  6. Acceptable Use Policy
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  You agree not to use the Service for any unlawful purpose or
                  in any way that could damage, disable, overburden, or impair
                  our Service. Prohibited activities include:
                </p>
                <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 ml-4">
                  <li>Violating any applicable laws or regulations</li>
                  <li>Infringing on intellectual property rights</li>
                  <li>
                    Transmitting malicious code or conducting security attacks
                  </li>
                  <li>Interfering with or disrupting the Service</li>
                  <li>Accessing other users' accounts without permission</li>
                  <li>
                    Using the Service for spam or unsolicited communications
                  </li>
                </ul>
              </section>

              <Separator className="my-8" />

              {/* Data Protection */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  7. Data Protection and Privacy
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  Your privacy is important to us. Please review our Privacy
                  Policy, which also governs your use of the Service, to
                  understand our practices regarding the collection and use of
                  your information.
                </p>
                <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4 flex items-start">
                  <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-3 mt-0.5 flex-shrink-0" />
                  <p className="text-blue-800 dark:text-blue-300 text-sm">
                    We implement appropriate security measures to protect your
                    data and comply with applicable data protection regulations,
                    including GDPR and CCPA where applicable.
                  </p>
                </div>
              </section>

              <Separator className="my-8" />

              {/* Intellectual Property */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  8. Intellectual Property Rights
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  The Service and its original content, features, and
                  functionality are and will remain the exclusive property of
                  Norbik HRMS and its licensors. The Service
                  is protected by copyright, trademark, and other laws.
                </p>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  You retain ownership of any data, information, or content that
                  you submit to or through the Service. By using the Service,
                  you grant us a limited license to use, store, and process your
                  content as necessary to provide the Service.
                </p>
              </section>

              <Separator className="my-8" />

              {/* Limitation of Liability */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  9. Limitation of Liability
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  In no event shall Norbik HRMS, its
                  directors, employees, partners, agents, suppliers, or
                  affiliates be liable for any indirect, incidental, special,
                  consequential, or punitive damages, including without
                  limitation, loss of profits, data, use, goodwill, or other
                  intangible losses, resulting from your use of the Service.
                </p>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  Our total liability to you for all damages, losses, and causes
                  of action shall not exceed the amount paid by you, if any, for
                  accessing or using the Service during the twelve (12) months
                  immediately preceding the date of the claim.
                </p>
              </section>

              <Separator className="my-8" />

              {/* Termination */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  10. Termination
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  You may terminate your account at any time by contacting our
                  customer support team. Upon termination, your right to use the
                  Service will cease immediately, and we may delete your account
                  and all associated data.
                </p>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  We reserve the right to terminate or suspend your account
                  immediately, without prior notice or liability, for any reason
                  whatsoever, including without limitation if you breach the
                  Terms.
                </p>
              </section>

              <Separator className="my-8" />

              {/* Changes to Terms */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  11. Changes to Terms
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  We reserve the right to modify or replace these Terms at any
                  time. If a revision is material, we will try to provide at
                  least 30 days' notice prior to any new terms taking effect.
                </p>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  Your continued use of the Service after any such changes
                  constitutes your acceptance of the new Terms. If you do not
                  agree to the new Terms, you must stop using the Service.
                </p>
              </section>

              <Separator className="my-8" />

              {/* Contact Information */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  12. Contact Information
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  If you have any questions about these Terms, please contact
                  us:
                </p>
                <div className="bg-gray-50 dark:bg-gray-900/40 rounded-lg p-4">
                  <p className="text-gray-700 dark:text-gray-300 mb-2">
                    <strong>Email:</strong>{" "}
                    {organizationDetails?.supportEmail || "-"}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300 mb-2">
                    <strong>Address:</strong>{" "}
                    {organizationDetails?.addressLine1 || "-"} , 
                    {organizationDetails?.addressLine2 || "-"} , 
                    {organizationDetails?.city || "-"} ,
                    {organizationDetails?.state || "-"} ,
                    {organizationDetails?.postalCode || "-"} ,
                    {organizationDetails?.country || "-"}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    <strong>Phone:</strong>{" "}
                    {organizationDetails?.supportPhone || "-"}
                  </p>
                </div>
              </section>

              {/* Effective Date */}
              <div className="text-center py-6 border-t border-border mt-8">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  These Terms and Conditions are effective as of January 7,
                  2026.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
