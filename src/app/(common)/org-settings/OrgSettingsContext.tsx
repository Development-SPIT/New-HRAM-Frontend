"use client";


import { useOrgRefresh } from '@/app/(modules)/contexts/org-setting-refresh-context/OrgRefreshContext';
import axios from "axios";
import currencyjs from 'currency.js';
import dayjs from 'dayjs';
import tz from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

dayjs.extend(utc);
dayjs.extend(tz);

export interface FormatSettings {
    dateFormat: string;
    timeFormat: string;
    currency: string;
    timezone: string;
    financialYear?: string;
}

export interface SettingsContextValue {
    orgSettings: FormatSettings | null;
    userPreferences: Partial<FormatSettings> | null;
    setOrgSettings: React.Dispatch<React.SetStateAction<FormatSettings | null>>;
    setUserPreferences: React.Dispatch<React.SetStateAction<Partial<FormatSettings> | null>>;
    loading: boolean; // ← add this
}

export const useSettings = (): SettingsContextValue => {
    const context = useContext(SettingsContext);
    if (!context) throw new Error('useSettings must be used within SettingsProvider');
    return context;
};

export const useFormatters = () => {

    const { orgSettings, userPreferences } = useSettings();

    const merged = {
        // dateFormat: userPreferences?.dateFormat || orgSettings?.dateFormat,
        // timeFormat: userPreferences?.timeFormat || orgSettings?.timeFormat,
        // currency: userPreferences?.currency || orgSettings?.currency,
        // timezone: userPreferences?.timezone || orgSettings?.timezone,
        // financialYear: userPreferences?.financialYear || orgSettings?.financialYear || 'Apr-Mar',

        dateFormat: orgSettings?.dateFormat,
        timeFormat: orgSettings?.timeFormat,
        currency: orgSettings?.currency,
        timezone: orgSettings?.timezone,
        financialYear: orgSettings?.financialYear

    };

    // Date formatter
    const formatDate = (date: Date | string | number | null) => {
        if (!date) return "-";
        try {
            const dateFormat = merged.dateFormat || "DD/MM/YYYY";
            return dayjs(date).tz(merged.timezone || undefined).format(dateFormat);
        } catch {
            return "-";
        }
    };
    // Time formatter
    const formatTime = (date: Date | string | number | null) => {
        if (!date) return "-";
        try {
            const timeFormat = merged.timeFormat || "hh:mm";
            return dayjs(date).tz(merged.timezone || undefined).format(timeFormat);
        } catch {
            return "-";
        }
    };

    // DateTime formatter with AM/PM
    const formatDateTime = (date: Date | string | number | null) => {
        if (!date) return "-";
        try {
            const dateFormat = merged.dateFormat || "DD/MM/YYYY";
            const timeFormat = merged.timeFormat || "hh:mm";
            return dayjs(date)
                .tz(merged.timezone || undefined)
                .format(`${dateFormat} ${timeFormat} A`); // 'A' adds AM/PM
        } catch {
            return "-";
        }
    };



    // Currency formatter
    const formatCurrency = (value: number) => {
        // Ensure currency is never undefined by providing a default e.g. 'USD'
        const currencyCode = merged.currency || 'INR';
        console.log("merged currencyCode",merged)

        console.log("currencyCode",currencyCode)
        return currencyjs(value, { symbol: getCurrencySymbol(currencyCode) }).format();
    };

    // Helper to map currency code to symbol (basic example)
    const getCurrencySymbol = (code: string) => {
        const symbols: Record<string, string> = {
            USD: '$',
            EUR: '€',
            INR: '₹',
            GBP: '£',
        };
        return symbols[code] || code;
    };


    return {
        formatDate,
        formatTime,
        formatDateTime,
        formatCurrency,
        currencySymbol: getCurrencySymbol(merged.currency || 'INR'),
        settings: merged,
    };

}

export const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

    const [orgSettings, setOrgSettings] = useState<FormatSettings | null>(null);
    const [userPreferences, setUserPreferences] = useState<Partial<FormatSettings> | null>(null);
    const [loading, setLoading] = useState(true);
    const { refreshFlags, triggerRefresh } = useOrgRefresh();


    const fetchContactInfo = async () => {
        try {
            const path = `${process.env.NEXT_PUBLIC_API_URL}/organizational-profile/fetchOrganizationProfile`;

            const response = await axios.get(path, {
                withCredentials: true,
                headers: {},
            });

            const { status, data } = response;



            if (status === 200 && data?.status === "success") {
                return data.data; // ✅ <- actual organization profile object
            } else {
                toast.error(data?.message || "Failed to fetch organizational profile data.");
                return null;
            }
        } catch (error: any) {
            const errorMessage =
                error.response?.data?.message ||
                "An unexpected error occurred while fetching contact information.";
            console.error("FetchContactInfo Error:", error);
            toast.error(errorMessage);
            return null;
        }
    };

    // ✅ ONE SINGLE loadSettings()
    const ORG_SETTINGS_KEY = "org_settings";

    const loadSettings = async (forceRefresh = false) => {
        setLoading(true);

        try {
            // ======================
            // Read from localStorage
            // ======================
            if (!forceRefresh) {
                const cachedSettings = localStorage.getItem(ORG_SETTINGS_KEY);

                if (cachedSettings) {
                    setOrgSettings(JSON.parse(cachedSettings));
                    setLoading(false);
                    return;
                }
            }

            // ======================
            // API Call
            // ======================
            const org = await fetchContactInfo();

            if (org) {
                const settings = {
                    dateFormat: org.dateFormat || "DD/MM/YYYY",
                    timeFormat: org.timeFormat || "HH:mm",
                    currency: org.baseCurrency || "USD",
                    timezone: org.timeZone || "UTC",
                    financialYear: org.financialYear,
                };

                setOrgSettings(settings);

                // ======================
                // Save to localStorage
                // ======================
                localStorage.setItem(
                    ORG_SETTINGS_KEY,
                    JSON.stringify(settings)
                );
            }
        } finally {
            setLoading(false);
        }
    };

    const isFirstMount = useRef(true);

    // 👉 First load
    useEffect(() => {
        loadSettings();
    }, []);

    // 👉 Force refresh on orgsettings change
    useEffect(() => {
        if (isFirstMount.current) {
            isFirstMount.current = false;
            return;
        }
        loadSettings(true);
    }, [refreshFlags.orgsettings]);


    return (
        <>
            <SettingsContext.Provider value={{ loading, orgSettings, userPreferences, setOrgSettings, setUserPreferences }}>
                {children}
            </SettingsContext.Provider>
        </>
    )
}


export const toTitleCase = (
  value?: string | null
): string => {
  if (!value) return "-";

  return value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};
