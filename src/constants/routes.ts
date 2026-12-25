/**
 * Central list of public authentication, legal, and onboarding routes.
 * These routes are light-theme only and bypass authentication checks.
 *
 * PURE CONSTANTS MODULE: Does not import React, browser APIs, or client/server modules.
 */
export const PUBLIC_ROUTES: readonly string[] = [
  "/",
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/set-forgot-password",
  "/set-new-password",
  "/plan-payment",
  "/renewal-page",
  "/send-requests",
  "/verify-email-otp",
  "/verify-forgot-pass-otp",
  "/contact-sales",
  "/two-step-verify",
];
