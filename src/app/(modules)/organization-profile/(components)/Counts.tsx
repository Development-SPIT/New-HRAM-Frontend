"use client";
import { Card, CardContent } from "@/app/(common)/(components)/(models)/card";
import { StatCard } from "@/app/(common)/(components)/(models)/cards";
import React, { useEffect, useState } from "react";

import {
  Briefcase,
  Building2,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCount } from "@/app/(modules)/contexts/CountContext";
import { fetchCounts } from "../organizationProfileApi";

interface CountsProps {
  refresh: number;
}

const Counts: React.FC<CountsProps> = ({
  refresh,
  // setActiveTab
}) => {
  const router = useRouter();

  const { counts: globalCounts, increment } = useCount();


  const handleTabChange = (tab: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("tab", tab);
    router.push(`?${params.toString()}`);
  };

  const [counts, setCounts] = useState({
    users: 0,
    departments: 0,
    branches: 0,
  });

  const [trends, setTrends] = useState<any>({}); // holds API-based trend %s

  useEffect(() => {
    const getCounts = async () => {
      const response = await fetchCounts();
      if (response) {
        setCounts(response);
      }
    };
    getCounts();
  }, [
    refresh,
    globalCounts.users,
    globalCounts.departments,
    globalCounts.branches,
  ]);

  const [subscription, setSubscription] = useState<any>(null);
  const [restrictions, setRestrictions] = useState(null);


  // WE ARE NOT USING THIS DATA
  useEffect(() => {
  }, []);

  // fetch trends (optional if your backend provides them)

  // ==============================
  // WE ARE NOT UISING THIS FOR NOW 
  // ===============================
  useEffect(() => {

  }, []);

  // Build stat cards
  const stats = [
    {
      icon: Building2,
      value: counts.branches,
      label: "Total Branches",

      bgColor:
        "bg-gradient-to-br from-blue-500/20 to-blue-500/10 dark:from-blue-900/40 dark:to-blue-800/30",
      iconBg: "bg-blue-600",
      iconColor: "text-white",

      description: "All branches",
      onClick: () => handleTabChange("branches"),
    },

    {
      icon: Briefcase,
      value: counts.departments,
      label: "Total Departments",
      bgColor:
        "bg-gradient-to-br from-yellow-500/20 to-yellow-500/10 dark:from-yellow-900/40 dark:to-yellow-800/30",

      iconBg: "bg-yellow-600",
      iconColor: "text-white",
      description: "Organizational units",
      onClick: () => handleTabChange("departments"),
    },

    {
      icon: Users,
      value: counts.users,
      label: "Total Users",
      bgColor:
        "bg-gradient-to-br from-cyan-500/20 to-cyan-500/10 dark:from-cyan-900/40 dark:to-cyan-800/30",
      iconBg: "bg-cyan-600",
      iconColor: "text-white",
      description: "System users",
      redirectTo: "/users",
    },
  ];

  return (
    <div className="mb-8 bg-background text-foreground">
      <Card className="bg-bg-background/80 mt-6 backdrop-blur-sm border-1 shadow-xl rounded-2xl overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-main">
              Organization Overview
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {stats.map((stat, index) => (
              <StatCard key={index} {...stat} />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Counts;
