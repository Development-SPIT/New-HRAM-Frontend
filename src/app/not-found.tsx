'use client'
import { useRouter } from "next/navigation";
import { Button } from "../app/(common)/(components)/(models)/button";
import { Construction, ArrowLeft } from "lucide-react";
import { useAuthStore } from "@/app/(auth)/store/authStore";
import { getLandingRoute } from "@/app/utils/permissionUtils";

export default function NotFoundPage() {
    const router = useRouter();

    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const isAuthInitializing = useAuthStore((state) => state.isAuthInitializing);

    const handleGoBack = () => {
        // Not signed in → sign-in page; signed in → first page the user can VIEW
        router.replace(isAuthenticated ? getLandingRoute() : "/sign-in");
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-6">
            <Construction className="w-16 h-16 text-main" />
            <h1 className="text-3xl font-semibold text-foreground">Page Not Ready Yet 🚧</h1>
            <p className="text-main max-w-md">
                This page is still under construction. Please check back later or go back to the home page.
            </p>
            <Button
                onClick={handleGoBack}
                disabled={isAuthInitializing}
                className="flex items-center gap-2"
            >
                <ArrowLeft className="w-4 h-4" />
                {isAuthenticated ? "Go to Home" : "Go Back to Sign-In"}
            </Button>
        </div>
    );
}