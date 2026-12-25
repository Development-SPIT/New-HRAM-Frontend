"use client";
import { useEffect, useState } from "react";

import Loader from "@/app/(common)/(components)/(models)/Loader";
import { useFormatters } from "@/app/(common)/org-settings/OrgSettingsContext";
import { RoutePermissionGuard } from "@/app/permissions/RoutePermissionGuard";
import { fetchAllPlanDetails, fetchOrgSubscriptionDetails, fetchRestrictions } from "@/services/subscription/subscriptionApi";
import {
  Activity,
  CheckCircle,
  CreditCard,
  IndianRupee,
  Layers,
  XCircle
} from "lucide-react";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/(common)/(components)/(models)/card";
import { Progress } from "@/app/(common)/(components)/(models)/progress";

export default function SubscriptionTab() {



  const [subscription, setSubscription] = useState<any>(null);
  const [availablePlans, setAvailablePlans] = useState<any[]>([]);
  const { formatDate, formatTime, formatDateTime, formatCurrency, settings } = useFormatters();

  const [loading, setLoading] = useState(true);
  const [restrictions, setRestrictions] = useState<any[]>([]);



  useEffect(() => {
    const fetchData = async () => {
      const data = await fetchOrgSubscriptionDetails();
      const plansData = await fetchAllPlanDetails();

      if (data) setSubscription(data);
      if (plansData?.success && Array.isArray(plansData.data)) {
        setAvailablePlans(plansData.data); // <- only set the array
      } else {
        setAvailablePlans([]);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    const getRestrictions = async () => {
      const data = await fetchRestrictions();
      if (data) setRestrictions(data);
    };
    getRestrictions();
  }, []);
  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader /> {/* Your animated/custom loader */}
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="text-center py-10 text-gray-600 dark:text-gray-400">
        No subscription data available
      </div>
    );
  }



  // Grab first billing info if exists
  const billing = subscription.billingInfo?.[0];









  return (
    <RoutePermissionGuard moduleName="Organization Setting" submoduleName="Subscription">

      <div className="space-y-6">
        <div
          className={`grid grid-cols-1 gap-4
    ${!subscription?.plan?.set_trial
              ? "sm:grid-cols-2 xl:grid-cols-3"
              : "sm:grid-cols-2 xl:grid-cols-2"
            }`}
        >
          {/* Current Plan */}
          <Card
            className="relative overflow-hidden
 border border-blue-300
 bg-blue-100
 dark:bg-blue-950/50
 dark:border-blue-500/40 dark:hover:border-blue-500/70
 dark:shadow-lg dark:shadow-black/20
 hover:shadow-lg transition-all duration-300"
          >
            <div
              className="absolute inset-0
 bg-gradient-to-br from-white/10 to-transparent
 dark:from-white/5
 opacity-0 hover:opacity-100
 transition-opacity duration-300
 pointer-events-none"
            />

            <CardHeader className="max-xl:flex-wrap max-xl:gap-2 pb-3 flex items-center justify-between border-b border-blue-300 dark:border-blue-800 relative">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-200 dark:bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <CreditCard className="h-4 w-4 text-blue-800 dark:text-blue-400" />
                </div>

                <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">
                  Current Plan
                </CardTitle>
              </div>

              {subscription.subscription_type && (
                <Badge
                  variant="outline"
                  className="bg-blue-200 text-blue-900 border border-blue-300 font-semibold
 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800"
                >
                  {subscription.subscription_type}
                </Badge>
              )}
            </CardHeader>

            <CardContent className="relative pt-4">
              <div className="space-y-3 text-center">
                <h3 className="text-2xl font-extrabold text-slate-950 dark:text-white">
                  {subscription.plan.plan_name}
                </h3>

                {billing && (
                  <div className="max-xl:flex-wrap flex items-center justify-between gap-3 mt-4">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-300">
                      Monthly Cost
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-white border-blue-300 text-slate-900 font-semibold dark:bg-blue-900/60 dark:border-blue-500/40 dark:text-blue-200"
                    >
                      ₹{billing?.price ?? subscription.price}
                    </Badge>
                  </div>
                )}

                {subscription?.plan_cycle && (
                  <div className="max-xl:flex-wrap flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-300">
                      Current Plan Cycle
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-white border-blue-300 text-slate-900 font-semibold dark:bg-blue-900/60 dark:border-blue-500/40 dark:text-blue-200"
                    >
                      {subscription.plan_cycle.charAt(0).toUpperCase() +
                        subscription.plan_cycle.slice(1)}
                    </Badge>
                  </div>
                )}

                <div className="max-xl:flex-wrap flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-300">
                    Start Date
                  </span>
                  <Badge
                    variant="outline"
                    className="bg-white border-blue-300 text-slate-900 font-semibold dark:bg-blue-900/60 dark:border-blue-500/40 dark:text-blue-200"
                  >
                    {formatDate(subscription.start_date)}
                  </Badge>
                </div>

                {subscription?.trial_end_date && (
                  <div className="max-xl:flex-wrap flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-300">
                      Trial End Date
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-white border-blue-300 text-slate-900 font-semibold dark:bg-blue-900/60 dark:border-blue-500/40 dark:text-blue-200"
                    >
                      {formatDate(subscription.trial_end_date)}
                    </Badge>
                  </div>
                )}

                {!subscription?.plan?.set_trial && (
                  <div className="max-xl:flex-wrap flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-300">
                      Next Billing
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-white border-blue-300 text-slate-900 font-semibold dark:bg-blue-900/60 dark:border-blue-500/40 dark:text-blue-200"
                    >
                      {formatDate(subscription.renewal_date)}
                    </Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Usage Statistics */}
          <Card
            className="relative overflow-hidden
 border border-emerald-300
 bg-emerald-100
 dark:bg-emerald-950/50
 dark:border-emerald-500/40 dark:hover:border-emerald-500/70
 dark:shadow-lg dark:shadow-black/20
 hover:shadow-lg transition-all duration-300"
          >
            <div
              className="absolute inset-0
 bg-gradient-to-br from-white/10 to-transparent
 dark:from-white/5
 opacity-0 hover:opacity-100
 transition-opacity duration-300
 pointer-events-none"
            />

            <CardHeader className="pb-3 border-b border-emerald-300 dark:border-emerald-800 relative">
              <CardTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3">
                <div className="w-8 h-8 bg-emerald-200 dark:bg-green-500/10 rounded-lg flex items-center justify-center">
                  <Activity className="h-4 w-4 text-emerald-800 dark:text-green-400" />
                </div>
                Usage Statistics
              </CardTitle>
            </CardHeader>

            <CardContent className="relative pt-4">
              <div className="space-y-4 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                {restrictions
                  ?.filter((item: any) => item.set_limit === true)
                  .map((item: any) => {
                    const used = Number(item.current_usage) || 0;
                    const max = isNaN(Number(item.value))
                      ? null
                      : Number(item.value);
                    const progress = max
                      ? Math.min((used / max) * 100, 100)
                      : 0;

                    return (
                      <div key={item.feature_id} className="space-y-2">
                        <div className="max-xl:flex-wrap flex justify-between text-sm items-center gap-3">
                          <span className="text-sm font-semibold text-slate-800 dark:text-slate-300">
                            {item.feature_name}
                          </span>

                          {max !== null ? (
                            <span className="text-sm font-bold text-slate-900 dark:text-slate-300">
                              {used} / {max}
                            </span>
                          ) : (
                            <span
                              className={`px-2 py-0.5 rounded text-xs font-semibold ${item.value === "Enabled"
                                ? "bg-green-200 text-green-900 dark:bg-green-900/30 dark:text-green-300"
                                : item.value === "Disabled"
                                  ? "bg-red-200 text-red-900 dark:bg-red-900/30 dark:text-red-300"
                                  : "bg-gray-200 text-gray-800 dark:bg-emerald-900/70 dark:text-emerald-200"
                                }`}
                            >
                              {item.value}
                            </span>
                          )}
                        </div>

                        {max !== null && (
                          <Progress
                            value={progress}
                            className="h-2 border-0 bg-emerald-300 dark:bg-emerald-900/70 dark:[&>[data-slot=progress-indicator]]:bg-emerald-400"
                          />
                        )}
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>

          {/* Billing Information */}
          {!subscription?.plan?.set_trial && (
            <Card
              className="relative overflow-hidden
 border border-purple-300
 bg-purple-100
 dark:bg-purple-950/50
 dark:border-purple-500/40 dark:hover:border-purple-500/70
 dark:shadow-lg dark:shadow-black/20
 hover:shadow-lg transition-all duration-300"
            >
              <CardHeader className="pb-3 border-b border-purple-300 dark:border-purple-800 relative">
                <CardTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-3">
                  <div className="p-2 bg-purple-700 dark:bg-purple-500 text-white rounded-lg">
                    <IndianRupee className="h-5 w-5" />
                  </div>
                  Billing Information
                </CardTitle>
              </CardHeader>

              <CardContent className="relative pt-4">
                <div className="space-y-3">
                  <div className="max-xl:flex-wrap flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-300">
                      Billing Cycle
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-white border-purple-300 text-slate-900 font-semibold dark:bg-purple-900/60 dark:border-purple-500/40 dark:text-purple-200"
                    >
                      {subscription?.plan_cycle
                        ? subscription.plan_cycle.charAt(0).toUpperCase() +
                        subscription.plan_cycle.slice(1)
                        : "-"}
                    </Badge>
                  </div>

                  <div className="max-xl:flex-wrap flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-300">
                      Billing ID
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-white border-purple-300 text-slate-900 font-semibold dark:bg-purple-900/60 dark:border-purple-500/40 dark:text-purple-200"
                    >
                      {subscription.billing_id || "-"}
                    </Badge>
                  </div>

                  <div className="max-xl:flex-wrap flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-300">
                      Payment Method
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-white border-purple-300 text-slate-900 font-semibold dark:bg-purple-900/60 dark:border-purple-500/40 dark:text-purple-200"
                    >
                      {subscription?.payment_mode?.name || "Offline"}
                    </Badge>
                  </div>

                  <div className="max-xl:flex-wrap flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-300">
                      Payment Status
                    </span>
                    <Badge
                      variant="outline"
                      className={`bg-white font-semibold dark:bg-purple-900/60 ${subscription.payment_status === "paid"
                        ? "text-green-700 border-green-500 dark:text-green-600 dark:border-green-400"
                        : subscription.payment_status === "pending"
                          ? "text-yellow-700 border-yellow-500 dark:text-yellow-600 dark:border-yellow-400"
                          : "text-red-700 border-red-500 dark:text-red-600 dark:border-red-400"
                        }`}
                    >
                      {subscription.payment_status
                        ? subscription.payment_status.charAt(0).toUpperCase() +
                        subscription.payment_status.slice(1)
                        : "-"}
                    </Badge>
                  </div>

                  <div className="max-xl:flex-wrap flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-300">
                      Auto-renewal
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-white border-purple-300 text-slate-900 font-semibold dark:bg-purple-900/60 dark:border-purple-500/40 dark:text-purple-200"
                    >
                      {subscription.auto_renewal ? "Yes" : "No"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Subscription Features */}

        <Card className="bg-background/80 backdrop-blur-sm border-1 shadow-xl rounded-2xl overflow-hidden">
          <CardHeader
            className="flex items-center justify-between 
 bg-gradient-to-r from-purple-500/10 to-pink-500/5 
 border-b border-border/60 
 px-[21px] py-[10px]"
          >
            <div className="flex items-center justify-between w-full">

              {/* LEFT */}
              <CardTitle className="flex items-center gap-3">

                <div className="w-8 h-8 bg-purple-500/10 rounded-lg flex items-center justify-center">
                  <Layers className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </div>

                <div className="leading-tight">
                  <h3 className="text-xl font-bold text-main">
                    Plan Features & Services
                  </h3>
                  <p className="text-sm text-sub">
                    Overview of all included features and services in your subscription
                  </p>
                </div>

              </CardTitle>

            </div>
          </CardHeader>

          <CardContent className="p-5 pt-4 space-y-10">

            {/* ----------------- FEATURES SECTION ----------------- */}
            <div>
              <h3 className="text-lg font-semibold text-forground mb-4 border-b pb-2">
                Features
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subscription.features && subscription.features.length > 0 ? (
                  [...subscription.features]
                    .sort((a: any, b: any) => {
                      const aEnabled = a.feature_value !== "Disabled" && a.feature_value !== null;
                      const bEnabled = b.feature_value !== "Disabled" && b.feature_value !== null;
                      return aEnabled === bEnabled ? 0 : aEnabled ? -1 : 1;
                    })
                    .map((item: any) => {
                      const isEnabled =
                        item.feature_value !== "Disabled" && item.feature_value !== null;

                      return (
                        <div key={item.feature_id} className="flex items-start gap-3">
                          {isEnabled ? (
                            <CheckCircle className="h-5 w-5 text-green-500 mt-1" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-500 mt-1" />
                          )}

                          <div>
                            <span
                              className={`block text-sm font-medium ${isEnabled
                                ? "text-foreground"
                                : "text-main"
                                }`}
                            >
                              {item.feature_name}
                            </span>

                            <p
                              className={`text-xs mt-0.5 ${isEnabled
                                ? "text-foreground"
                                : "text-main"
                                }`}
                            >
                              {item.description || "—"}
                            </p>
                          </div>
                        </div>
                      );
                    })
                ) : (
                  <p className="max-lg:col-span-full text-foreground col-span-3 text-center">
                    No features available
                  </p>
                )}
              </div>
            </div>

            {/* ----------------- SERVICES SECTION ----------------- */}
            <div>
              <h3 className="text-lg font-semibold text-forground mb-4 border-b pb-2">
                Services
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subscription.services && subscription.services.length > 0 ? (
                  [...subscription.services]
                    .sort((a: any, b: any) =>
                      a.status === b.status ? 0 : a.status ? -1 : 1
                    )
                    .map((item: any) => (
                      <div key={item.serviceId} className="flex items-start gap-3">
                        {item.status ? (
                          <CheckCircle className="h-5 w-5 text-green-500 mt-1" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500 mt-1" />
                        )}

                        <div>
                          <span
                            className={`block text-sm font-medium ${item.status
                              ? "text-foreground"
                              : "text-main"
                              }`}
                          >
                            {item.name}
                          </span>

                          <p
                            className={`text-xs mt-0.5 ${item.status
                              ? "text-foreground"
                              : "text-main"
                              }`}
                          >
                            {item.description || "—"}
                          </p>
                        </div>
                      </div>
                    ))
                ) : (
                  <p className="max-lg:col-span-full text-foreground col-span-3 text-center">
                    No services available
                  </p>
                )}
              </div>
            </div>

          </CardContent>
        </Card>
      </div>

    </RoutePermissionGuard >

  );
}
