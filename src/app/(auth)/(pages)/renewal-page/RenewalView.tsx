"use client";

import { Card, CardHeader, CardTitle, CardDescription } from "@/app/(common)/(components)/(models)/card";
export default function Dashboard() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="max-md:w-[calc(100vw-2rem)] w-[600px] p-8 border-2 border-red-500 bg-red-50 shadow-xl rounded-2xl">
        <CardHeader>
          <CardTitle className="text-red-700 text-center">
            ⚠ Subscription Expired
          </CardTitle>
          <CardDescription className="text-center">
            Your organization’s subscription has expired. Please renew to
            continue uninterrupted access.
          </CardDescription>
          <div className="flex justify-center">
            <button
              onClick={() => (window.location.href = "/sign-in")}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg shadow-md transition-colors"
            >
              Renew Subscription
            </button>
          </div>
        </CardHeader>
      </Card>
    </div>
  );
}