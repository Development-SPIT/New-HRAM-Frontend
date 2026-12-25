"use client";

import { checkRestrictions } from "@/services/subscription/restrictionApi";
import {
  getCachedRestriction,
  pendingRequests,
  setCachedRestriction,
} from "@/services/subscription/restrictionCache";
import { useEffect, useState } from "react";
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/app/(common)/(components)/(models)/tooltip";

interface RestrictedButtonProps {
  featureId: number;
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  variant?: "outline" | "default" | "destructive";
  className?: string;
  refreshKey?: number;
}

export const RestrictedButton: React.FC<RestrictedButtonProps> = ({
  featureId,
  label,
  icon,
  onClick,
  variant = "default",
  className = "",
  refreshKey = 0,
}) => {
  const [isAllowed, setIsAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchRestriction = async () => {
      try {
        const CACHE_TTL = 5 * 60 * 1000;

        // Cache
        const cached = getCachedRestriction(featureId);

        if (cached && Date.now() - cached.lastFetched < CACHE_TTL) {
          if (mounted) {
            setIsAllowed(cached.allowed);
          }
          return;
        }

        // Prevent duplicate requests
        if (pendingRequests.has(featureId)) {
          const allowed = await pendingRequests.get(featureId)!;

          if (mounted) {
            setIsAllowed(allowed);
          }

          return;
        }

        const request = (async () => {
          const restriction = await checkRestrictions(featureId);

          const allowed = restriction?.allowed ?? false;
          setCachedRestriction(featureId, allowed);

          return allowed;
        })();

        pendingRequests.set(featureId, request);

        const allowed = await request;

        pendingRequests.delete(featureId);

        if (mounted) {
          setIsAllowed(allowed);
        }
      } catch (err) {
        pendingRequests.delete(featureId);

        console.error(err);

        if (mounted) {
          setIsAllowed(false);
        }
      }
    };

    fetchRestriction();

    return () => {
      mounted = false;
    };
  }, [featureId, refreshKey]);

  if (isAllowed === null) {
    return (
      <Button disabled variant={variant} className={className}>
        {icon && <span className="mr-2">{icon}</span>}
        {label}
      </Button>
    );
  }

  if (!isAllowed) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <span>
              <Button disabled variant={variant} className={className}>
                {icon && <span className="mr-2">{icon}</span>}
                {label}
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent>
            Subscription limit reached. You cannot perform this action.
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <Button onClick={onClick} variant={variant} className={className}>
      {icon && <span className="mr-2">{icon}</span>}
      {label}
    </Button>
  );
};
