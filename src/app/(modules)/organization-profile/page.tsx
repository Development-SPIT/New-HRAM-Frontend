"use client";

import OrganizationProfile from "./OrganizationProfileView";

// The screen itself lives in OrganizationProfileView.tsx so the Setup guide can
// show the same Profile form inside its steps (a page file cannot take props).
export default function OrganizationProfilePage() {
  return <OrganizationProfile />;
}
