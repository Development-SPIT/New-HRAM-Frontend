"use client";
import { fetchPlansByProduct } from "@/services/subscription/subscriptionApi";
import {
  ArrowLeft,
  Building2,
  Check,
  TrendingUp,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/app/(common)/(components)/(models)/button";
import SectionTrust from "./SectionTrust";

interface PricingPageProps {
  onBack: (selectedPlan?: any) => void;
  onSelectPlan: (planType: string) => void;
  onShowContactSales: () => void;
}

export function PricingPage({
  onBack,
  onSelectPlan,
  onShowContactSales,
}: PricingPageProps) {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Colors and icons follow the order in which Billing returns the plans.
  const planStyles = [
    { color: "blue", icon: Zap },
    { color: "green", icon: TrendingUp },
    { color: "orange", icon: Building2 },
  ];

  useEffect(() => {
    const getPlans = async () => {
      setLoading(true);
      try {
        const plansData = await fetchPlansByProduct(); // <- array directly


        if (plansData && plansData.length > 0) {
          const transformedPlans = plansData.map((plan: any, planIndex: number) => {
            const style = planStyles[planIndex % planStyles.length];
            const features: Record<string, any> = {};
            plan.featureMappings.forEach((mapping: any) => {
              if (mapping.status === "Active") {
                features[mapping.feature.feature_name] = {
                  value: mapping.feature_value,
                  defaultValue: mapping.feature.default_value,
                  description: mapping.feature.description,
                  feature_display_name: mapping.feature.feature_display_name,
                  is_upcoming: mapping.is_upcoming,
                };
              }
            });
            return {
              plan_id: plan.plan_id,
              name: plan.plan_name,
              set_trial: plan.set_trial,
              subtitle: plan.description,
              price: plan.price || "Custom",
              period: plan.period || "",
              color: style.color,
              icon: style.icon,
              features,
              billing: plan.billing ?? null,
            };
          });

          setPlans(transformedPlans);
        }

      } catch (err: any) {
        toast.error(err?.message || "Failed to fetch plans");
      } finally {
        setLoading(false);
      }
    };

    getPlans();
  }, []);


  const tableColors: Record<string, { text: string; cell: string; mark: string }> = {
    blue: { text: "text-[#10b981]", cell: "bg-green-500/5", mark: "bg-green-500/20 text-green-600 dark:text-green-400" },
    green: { text: "text-primary", cell: "bg-[rgba(0,104,255,0.05)]", mark: "bg-[rgba(0,104,255,0.3)] text-[#0068FF]" },
    orange: { text: "text-[#f59e0b]", cell: "bg-orange-500/5", mark: "bg-orange-500/20 text-orange-600 dark:text-orange-400" },
  };

  const featureKeys = Array.from(
    new Set(plans.flatMap(plan => Object.keys(plan.features)))
  );


  if (loading) {
    return <div className="text-center py-12 text-gray-600 dark:text-gray-400">Loading plans...</div>;
  }



  if (plans.length === 0) {
    return (
      <div className="text-center py-12 text-gray-600 dark:text-gray-400">
        <p className="mb-4">No HRMS plan is available right now. Please try again later.</p>
        <Button variant="outline" onClick={() => onBack()}>Back</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 dark:from-blue-950/30 via-white dark:via-gray-900 to-cyan-50 dark:to-cyan-950/30">
      <div className="container mx-auto max-w-7xl bg-[#00000000] px-[14px] pt-[0px] pb-[56px]">
        <div className="mx-[0px] mt-[0px] mb-[32px] mb-[36px]">
          <div className="flex items-center justify-between m-[0px] pt-[20px]">
            <Button
              variant="ghost"
              onClick={onBack}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </div>

          <div className="text-center p-[0px]">


            <h1 className="text-5xl font-extrabold text-gray-900 dark:text-gray-100 mb-2 leading-tight">
              Choose the plan that fits
            </h1>
            <h2 className="text-5xl font-extrabold bg-gradient-to-r from-blue-600 to-blue-600 bg-clip-text text-transparent px-[0px] pt-[0px] pb-[11px]">your organisation</h2>
          </div>
        </div>


        <div className={plans.length > 1 ? "grid lg:grid-cols-3 gap-6 mb-16" : "mx-auto max-w-md mb-16"}>
          {plans.map((plan, index) => {



            const cardColorClasses = {
              blue: {
                border: "border-green-500/40",
                bg: "bg-gray-900",
                badge: "bg-green-500/20 border-green-500/40 text-green-400",
                icon: "bg-green-500/20 border-green-500/40",
                button: "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-lg shadow-green-500/30"
              },
              green: {
                border: "border-indigo-500/40",
                bg: "bg-gray-900",
                badge: "bg-indigo-500/20 border-indigo-500/40 text-indigo-400",
                icon: "bg-indigo-500/20 border-indigo-500/40",
                button: "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-lg shadow-indigo-500/30"
              },
              orange: {
                border: "border-orange-500/40",
                bg: "bg-gray-900",
                badge: "bg-orange-500/20 border-orange-500/40 text-orange-400",
                icon: "bg-orange-500/20 border-orange-500/40",
                button: "bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white shadow-lg shadow-orange-500/30"
              }
            };

            const colors = plan.color === 'blue' ? cardColorClasses.blue : plan.color === 'green' ? cardColorClasses.green : cardColorClasses.orange;

            return (
              <div key={index} className={`relative rounded-2xl border-2 ${colors.border} bg-white dark:bg-card shadow-xl overflow-visible flex flex-col h-full`}>
                <div className="p-8 flex flex-col h-full rounded-2xl bg-white dark:bg-card">
                  <div className="mb-6">
                    <div className={`inline-block rounded-full px-3 py-1.5 mb-4 ${plan.color === 'blue'
                      ? 'bg-[rgba(34,197,94,0.13)] border border-[rgba(34,197,94,0.35)]'
                      : plan.color === 'green'
                        ? 'bg-[rgba(0,104,255,0.15)] border border-[rgba(0,218,251,0.4)]'
                        : 'bg-[rgba(245,158,11,0.12)] border border-[rgba(245,158,11,0.38)]'
                      }`}>
                      <span className={`text-[11.5px] font-bold uppercase tracking-[0.461px] ${plan.color === 'blue'
                        ? 'text-[#22c55e]'
                        : plan.color === 'green'
                          ? 'text-[#00DAFB]'
                          : 'text-[#f59e0b]'
                        }`}>
                        {plan.name}
                      </span>
                    </div>

                    <div className={`flex items-center justify-start w-12 h-12 rounded-[14px] ${plan.color === 'blue'
                      ? 'bg-[rgba(34,197,94,0.13)] border border-[rgba(34,197,94,0.35)]'
                      : plan.color === 'green'
                        ? 'bg-[rgba(0,104,255,0.15)] border border-[rgba(0,218,251,0.4)]'
                        : 'bg-[rgba(245,158,11,0.12)] border border-[rgba(245,158,11,0.38)]'
                      }`}>
                      <plan.icon className={`h-[22px] w-[22px] ml-[13px] ${plan.color === 'blue'
                        ? 'stroke-[#22c55e]'
                        : plan.color === 'green'
                          ? 'stroke-[#04A2FB]'
                          : 'stroke-[#f59e0b]'
                        }`} strokeWidth={1.83333} />
                    </div>
                  </div>

                  <h3 className="text-lg font-bold mb-3 text-gray-900 dark:text-gray-100">
                    {plan.name}
                  </h3>

                  <p className="text-sm mb-6 min-h-[40px] text-gray-600 dark:text-gray-400">
                    {plan.subtitle}
                  </p>

                  {plan.set_trial ? (
                    // ======================
                    // Trial Available
                    // ======================
                    <Button
                      className={`w-full ${colors.button} rounded-xl py-6 text-base font-semibold mb-6`}
                      variant="outline"
                      onClick={() => onBack(plan)}
                    >
                      Start Free Trial
                    </Button>
                  ) : (
                    // ======================
                    // No Trial
                    // ======================
                    <Link 
                      href={{
                        pathname: "/contact-sales",
                        query: { plan: plan.name },
                      }}
                      passHref
                    >
                      <Button
                        asChild
                        className={`w-full ${colors.button} rounded-xl py-6 text-base font-semibold mb-6`}
                        variant="outline"
                      >
                        <span>Contact Sales</span>
                      </Button>
                    </Link>
                  )}

                  <div className="space-y-3 flex-grow mb-6">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">

                      </div>
                      <p className="font-semibold text-[13px] text-gray-700 dark:text-gray-300">
                        What&apos;s included
                      </p>
                    </div>

                    {Object.entries(plan.features).map(([featureKey, feature]: any) => {
                      if (!feature?.feature_display_name) return null;

                      return (
                        <div
                          key={featureKey}
                          className="flex items-start gap-3"
                        >
                          <div className="flex-shrink-0 mt-0.5">
                            <div
                              className={`w-5 h-5 border rounded-lg flex items-center justify-center ${feature.is_upcoming
                                ? "bg-yellow-100 dark:bg-yellow-900/30 border-yellow-400"
                                : colors.icon
                                }`}
                            >
                              <Check
                                className={`h-3 w-3 ${feature.is_upcoming
                                  ? "text-yellow-600 dark:text-yellow-400"
                                  : "text-gray-700 dark:text-gray-300"
                                  }`}
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            <p
                              className={`text-sm ${feature.is_upcoming
                                ? "text-yellow-700 dark:text-yellow-400"
                                : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                              {feature.feature_display_name}
                            </p>

                            {feature.is_upcoming && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border border-yellow-300 dark:border-yellow-700">
                                Upcoming
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="relative">

          <h3 className="text-[36px] font-extrabold text-[#0f172a] dark:text-gray-100 text-center mb-8 tracking-[-0.72px]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            {plans.length > 1 ? "Compare all features" : "All features"}
          </h3>

          <div className="bg-white dark:bg-card border border-border rounded-[24px] shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-1px_rgba(0,0,0,0.06)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse" style={{ fontFamily: "'Inter', sans-serif" }}>
                <thead>
                  <tr className="bg-white dark:bg-card border-b-2 border-border sticky top-0">
                    <th className="px-6 h-[70px] text-left bg-white dark:bg-card rounded-tl-[24px] border-r border-border">
                      <span className="text-[16px] font-extrabold text-[#0f172a] dark:text-gray-100" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Features & Services</span>
                    </th>
                    {plans.map((plan, colIdx) => (
                      <th
                        key={plan.plan_id}
                        className={`px-6 h-[70px] text-center bg-white dark:bg-card ${colIdx !== plans.length - 1 ? "border-r border-border" : "rounded-tr-[24px]"}`}
                      >
                        <span className={`text-[16px] font-extrabold ${tableColors[plan.color].text}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{plan.name}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {featureKeys.map((featureKey, idx) => (
                    <tr
                      key={idx}
                      className="border-t border-border hover:bg-slate-50/60 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      {/* ====================== */}
                      {/* Feature Column */}
                      {/* ====================== */}
                      <td className="px-6 py-4 border-r border-border">
                        <div className="flex flex-col">
                          <p className="text-[13.25px] font-bold text-[#0f172a] dark:text-gray-100 leading-[15px] mb-1">
                            {featureKey}
                          </p>

                          <p className="text-[12px] font-normal text-[#0f172a] dark:text-gray-100 leading-[15px]">
                            {plans.find(plan => plan.features?.[featureKey]?.description)
                              ?.features?.[featureKey]?.description || "-"}
                          </p>
                        </div>
                      </td>

                      {/* ====================== */}
                      {/* Dynamic Plan Columns */}
                      {/* ====================== */}
                      {plans.map((plan, colIdx) => {
                        const feature = plan.features?.[featureKey];

                        return (
                          <td
                            key={colIdx}
                            className={`px-6 py-4 ${tableColors[plan.color].cell} ${colIdx !== plans.length - 1
                                ? "border-r border-border "
                                : ""
                              }`}
                          >
                            {feature?.feature_display_name ? (
                              <div className="flex justify-center">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${tableColors[plan.color].mark}`}>
                                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                                </div>
                              </div>
                            ) : (
                              <div className="flex justify-center">
                                <span className="text-[#94a3b8] dark:text-gray-400">—</span>
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-16 h-[191px]">
          <SectionTrust />
        </div>

          <div className="text-center mt-16 bg-gradient-to-b from-[#f8fafc] to-[#f1f5f9] rounded-[24px] border border-border py-14 px-8 shadow-[inset_0px_2px_4px_0px_rgba(255,255,255,0.5)]">
            <h3 className="text-[38.4px] font-extrabold text-black dark:text-gray-100 mb-4 tracking-[-1.536px]" style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontVariationSettings: "'opsz' 14, 'wdth' 100" }}>
              Manage your people smarter
            </h3>

            <p className="text-[15px] text-black dark:text-gray-100 mb-10 max-w-3xl mx-auto">
              Keep employees, branches, departments and roles of your organisation in one place.
            </p>


            <div className="max-xl:flex-wrap flex items-center justify-center gap-4">
              {/* ====================== */}
              {/* Trial Buttons */}
              {/* ====================== */}
              {plans
                .filter((plan) => plan.set_trial)
                .map((plan, index) => (
                  <Button
                    key={index}
                    className="bg-gradient-to-br from-[#00DAFB] to-[#0068ff] hover:from-[#04A2FB] hover:to-[#0052cc] text-white rounded-[12px] px-8 py-6 text-[15px] font-bold drop-shadow-[0px_0px_14px_rgba(108,108,255,0.35)] h-[47px]"
                    onClick={() => onBack(plan)}
                  >
                    Start free trial →
                  </Button>
                ))}

              {/* ====================== */}
              {/* Single Contact Sales */}
              {/* ====================== */}
              {plans.some((plan) => !plan.set_trial) && (
                <Link href="/contact-sales" passHref>
                  <Button
                    variant="outline"
                    className="bg-[rgba(255,255,255,0.06)] border border-[rgba(71,71,71,0.14)] text-primary rounded-[12px] px-8 py-6 text-[15px] font-semibold h-[47px] hover:bg-[rgba(255,255,255,0.12)]"
                  >
                    Contact sales
                  </Button>
                </Link>
              )}
            </div>






          </div>





        </div>

























      </div>


    </div>
  );
}
