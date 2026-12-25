export interface TimezoneOption {
    value: string;  // dayjs-compatible tz string
    label: string;  // user-friendly display
}

export const INDIAN_TIMEZONES: TimezoneOption[] = [
    { value: "Asia/Kolkata", label: "India Standard Time (UTC+05:30)" },
];