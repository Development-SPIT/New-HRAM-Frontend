import { getOrganizationDetails } from "@/services/subscription/subscriptionApi";
import {
  ArrowLeft,
  Calendar,
  Database,
  Eye,
  Globe,
  Lock,
  Shield,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { Card, CardContent } from "@/app/(common)/(components)/(models)/card";
import { Separator } from "@/app/(common)/(components)/(models)/separator";
import { Logo } from "@/app/(common)/(components)/Logo";
interface PrivacyPolicyPageProps {
  onBack: () => void;
}

export function PrivacyPolicyPage({ onBack }: PrivacyPolicyPageProps) {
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
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-full mb-4">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Privacy Policy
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

        {/* Privacy Policy Content */}
        <Card className="shadow-lg">
          <CardContent className="p-8">
            <div className="prose max-w-none">
              {/* Introduction */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  1. Introduction
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  At Norbik HRMS ("we," "our," or "us"), we
                  are committed to protecting your privacy and ensuring the
                  security of your personal information. This Privacy Policy
                  explains how we collect, use, disclose, and safeguard your
                  information when you use our HR management software
                  platform and related services.
                </p>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  By using our Service, you consent to the data practices
                  described in this Privacy Policy. If you do not agree with the
                  practices described in this policy, please do not use our
                  Service.
                </p>
              </section>

              <Separator className="my-8" />

              {/* Information We Collect */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  2. Information We Collect
                </h2>

                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3 flex items-center">
                  <Eye className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
                  2.1 Personal Information
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  We collect information that you provide directly to us,
                  including:
                </p>
                <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 ml-4 mb-6">
                  <li>
                    Account information (name, email address, phone number)
                  </li>
                  <li>
                    Company information (organization name, industry type)
                  </li>
                  <li>
                    Billing information (payment details, billing address)
                  </li>
                  <li>
                    Profile information (job title, department, preferences)
                  </li>
                  <li>Communication data (support requests, feedback)</li>
                </ul>

                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3 flex items-center">
                  <Database className="h-5 w-5 mr-2 text-green-600 dark:text-green-400" />
                  2.2 Usage Data
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  We automatically collect certain information about your use of
                  our Service:
                </p>
                <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 ml-4 mb-6">
                  <li>Log data (IP address, browser type, pages visited)</li>
                  <li>
                    Device information (operating system, device identifiers)
                  </li>
                  <li>
                    Usage patterns (features used, time spent, click patterns)
                  </li>
                  <li>Performance data (load times, error reports)</li>
                </ul>

                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3 flex items-center">
                  <Lock className="h-5 w-5 mr-2 text-purple-600 dark:text-purple-400" />
                  2.3 Asset and Business Data
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  Through your use of our asset management features, we process:
                </p>
                <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 ml-4">
                  <li>Asset records and inventory data</li>
                  <li>Maintenance schedules and work orders</li>
                  <li>Vendor and supplier information</li>
                  <li>Location and facility data</li>
                  <li>User roles and permissions</li>
                </ul>
              </section>

              <Separator className="my-8" />

              {/* How We Use Information */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  3. How We Use Your Information
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  We use the information we collect for the following purposes:
                </p>

                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4">
                    <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
                      Service Provision
                    </h4>
                    <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
                      <li>• Provide and maintain our Service</li>
                      <li>• Process transactions and billing</li>
                      <li>• Provide customer support</li>
                      <li>• Send service-related communications</li>
                    </ul>
                  </div>

                  <div className="bg-green-50 dark:bg-green-950/30 rounded-lg p-4">
                    <h4 className="font-semibold text-green-900 dark:text-green-300 mb-2">
                      Service Improvement
                    </h4>
                    <ul className="text-sm text-green-800 dark:text-green-300 space-y-1">
                      <li>• Analyze usage patterns and preferences</li>
                      <li>• Develop new features and functionality</li>
                      <li>• Improve user experience</li>
                      <li>• Conduct research and analytics</li>
                    </ul>
                  </div>

                  <div className="bg-purple-50 dark:bg-purple-950/30 rounded-lg p-4">
                    <h4 className="font-semibold text-purple-900 dark:text-purple-300 mb-2">
                      Communication
                    </h4>
                    <ul className="text-sm text-purple-800 dark:text-purple-300 space-y-1">
                      <li>• Send product updates and newsletters</li>
                      <li>• Provide technical support</li>
                      <li>• Share important service notices</li>
                      <li>• Respond to inquiries and feedback</li>
                    </ul>
                  </div>

                  <div className="bg-amber-50 dark:bg-amber-950/30 rounded-lg p-4">
                    <h4 className="font-semibold text-amber-900 dark:text-amber-300 mb-2">
                      Legal and Security
                    </h4>
                    <ul className="text-sm text-amber-800 dark:text-amber-300 space-y-1">
                      <li>• Comply with legal obligations</li>
                      <li>• Protect against fraud and abuse</li>
                      <li>• Enforce our terms of service</li>
                      <li>• Ensure platform security</li>
                    </ul>
                  </div>
                </div>
              </section>

              <Separator className="my-8" />

              {/* Information Sharing */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  4. Information Sharing and Disclosure
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  We do not sell, trade, or otherwise transfer your personal
                  information to third parties except in the following
                  circumstances:
                </p>

                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">
                  4.1 Service Providers
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  We may share your information with trusted third-party service
                  providers who assist us in operating our Service, such as:
                </p>
                <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 ml-4 mb-6">
                  <li>Cloud hosting and infrastructure providers</li>
                  <li>Payment processing companies</li>
                  <li>Email and communication service providers</li>
                  <li>Analytics and monitoring services</li>
                </ul>

                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">
                  4.2 Legal Requirements
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  We may disclose your information if required to do so by law
                  or in response to valid legal requests, such as:
                </p>
                <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 ml-4 mb-6">
                  <li>Court orders or legal process</li>
                  <li>Government investigations</li>
                  <li>Protection of our rights and property</li>
                  <li>Public safety concerns</li>
                </ul>

                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">
                  4.3 Business Transfers
                </h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  In the event of a merger, acquisition, or sale of business
                  assets, your information may be transferred as part of the
                  transaction, subject to appropriate confidentiality
                  protections.
                </p>
              </section>

              <Separator className="my-8" />

              {/* Data Security */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  5. Data Security
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  We implement comprehensive security measures to protect your
                  information:
                </p>

                <div className="grid md:grid-cols-3 gap-4 mb-6">
                  <div className="border border-border rounded-lg p-4 text-center">
                    <Lock className="h-8 w-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                      Encryption
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Data encrypted in transit and at rest using
                      industry-standard protocols
                    </p>
                  </div>

                  <div className="border border-border rounded-lg p-4 text-center">
                    <Shield className="h-8 w-8 text-green-600 dark:text-green-400 mx-auto mb-2" />
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                      Access Controls
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Strict access controls and authentication requirements
                    </p>
                  </div>

                  <div className="border border-border rounded-lg p-4 text-center">
                    <Database className="h-8 w-8 text-purple-600 dark:text-purple-400 mx-auto mb-2" />
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                      Regular Audits
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Regular security audits and vulnerability assessments
                    </p>
                  </div>
                </div>

                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  While we strive to protect your information, no method of
                  transmission over the internet or electronic storage is 100%
                  secure. We cannot guarantee absolute security, but we
                  continuously work to improve our security measures.
                </p>
              </section>

              <Separator className="my-8" />

              {/* Data Retention */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  6. Data Retention
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  We retain your information for as long as necessary to provide
                  our Service and fulfill the purposes outlined in this Privacy
                  Policy. Specific retention periods include:
                </p>
                <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 ml-4 mb-4">
                  <li>
                    <strong>Account Information:</strong> Retained while your
                    account is active and for 90 days after account closure
                  </li>
                  <li>
                    <strong>Usage Data:</strong> Retained for up to 2 years for
                    analytics and service improvement
                  </li>
                  <li>
                    <strong>Asset Data:</strong> Retained according to your data
                    retention settings and legal requirements
                  </li>
                  <li>
                    <strong>Financial Records:</strong> Retained for 7 years for
                    tax and accounting purposes
                  </li>
                </ul>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  You may request deletion of your data at any time, subject to
                  legal and contractual obligations.
                </p>
              </section>

              <Separator className="my-8" />

              {/* Your Rights */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  7. Your Privacy Rights
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  Depending on your location, you may have the following rights
                  regarding your personal information:
                </p>

                <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-6">
                  <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-300 mb-4">
                    Your Rights Include:
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-2">
                        Access & Portability
                      </h4>
                      <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
                        <li>• Request copies of your data</li>
                        <li>• Export your data in a portable format</li>
                        <li>• Review how your data is used</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-2">
                        Control & Correction
                      </h4>
                      <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
                        <li>• Update or correct your information</li>
                        <li>• Request deletion of your data</li>
                        <li>• Opt-out of marketing communications</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  To exercise these rights, please contact us using the
                  information provided in the "Contact Us" section below. We
                  will respond to your request within 30 days.
                </p>
              </section>

              <Separator className="my-8" />

              {/* International Transfers */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                  <Globe className="h-6 w-6 mr-2 text-blue-600 dark:text-blue-400" />
                  8. International Data Transfers
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  Your information may be processed and stored in countries
                  other than your own, including the United States and other
                  countries where our service providers operate. These countries
                  may have different data protection laws than your country.
                </p>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  When we transfer your data internationally, we ensure
                  appropriate safeguards are in place, such as standard
                  contractual clauses or adequacy decisions, to protect your
                  information in accordance with applicable data protection
                  laws.
                </p>
              </section>

              <Separator className="my-8" />

              {/* Cookies and Tracking */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  9. Cookies and Tracking Technologies
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  We use cookies and similar tracking technologies to enhance
                  your experience with our Service:
                </p>

                <div className="space-y-4">
                  <div className="border-l-4 border-blue-500 pl-4">
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                      Essential Cookies
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Required for basic functionality, security, and user
                      authentication
                    </p>
                  </div>

                  <div className="border-l-4 border-green-500 pl-4">
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                      Performance Cookies
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Help us understand how users interact with our Service to
                      improve performance
                    </p>
                  </div>

                  <div className="border-l-4 border-purple-500 pl-4">
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                      Preference Cookies
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Remember your settings and preferences for a personalized
                      experience
                    </p>
                  </div>
                </div>

                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mt-4">
                  You can control cookie preferences through your browser
                  settings. However, disabling certain cookies may affect the
                  functionality of our Service.
                </p>
              </section>

              <Separator className="my-8" />

              {/* Changes to Privacy Policy */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  10. Changes to This Privacy Policy
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  We may update this Privacy Policy from time to time to reflect
                  changes in our practices or applicable laws. When we make
                  changes, we will:
                </p>
                <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 ml-4 mb-4">
                  <li>
                    Update the "Last Updated" date at the top of this policy
                  </li>
                  <li>Send you an email notification for material changes</li>
                  <li>Post a notice on our Service for significant updates</li>
                  <li>Provide additional notice as required by law</li>
                </ul>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  Your continued use of our Service after any changes indicates
                  your acceptance of the updated Privacy Policy.
                </p>
              </section>

              <Separator className="my-8" />

              {/* Contact Information */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  11. Contact Us
                </h2>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  If you have questions about this Privacy Policy or our privacy
                  practices, please contact us:
                </p>

                <div className="bg-gray-50 dark:bg-gray-900/40 rounded-lg p-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">
                        General Inquiries
                      </h4>
                      <p className="text-gray-700 dark:text-gray-300 mb-2">
                        <strong>Email:</strong>{" "}
                        {organizationDetails?.supportEmail || "-"}
                      </p>
                      <p className="text-gray-700 dark:text-gray-300 mb-2">
                        <strong>Phone:</strong>{" "}
                        {organizationDetails?.supportPhone || "-"}
                      </p>
                      <p className="text-gray-700 dark:text-gray-300">
                        <strong>Hours:</strong>{" "}
                        {organizationDetails?.workingHours || "-"}
                        PM EST
                      </p>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">
                        Mailing Address
                      </h4>
                      <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                        {organizationDetails?.addressLine1 || "-"} ,
                        <br />
                        {organizationDetails?.addressLine2 || "-"} ,
                        <br />
                        {organizationDetails?.city || "-"},{" "}
                        {organizationDetails?.state || "-"},{" "}
                        {organizationDetails?.postalCode || "-"} ,
                        <br />
                        {organizationDetails?.country || "-"}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Effective Date */}
              <div className="text-center py-6 border-t border-border mt-8">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  This Privacy Policy is effective as of January 7, 2026.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
