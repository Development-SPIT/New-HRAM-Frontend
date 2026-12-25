import { redirect } from "next/navigation";

// HRMS has no public home page. Signed-in users are sent on from /sign-in by AuthGuard.
export default function HomePage() {
  redirect("/sign-in");
}
