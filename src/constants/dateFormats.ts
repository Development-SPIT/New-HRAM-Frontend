export interface DateFormatOption {
    value: string;  // format string used in dayjs
    label: string;  // user-friendly display
}

export const DATE_FORMATS: DateFormatOption[] = [
    { value: "DD/MM/YYYY", label: "DD/MM/YYYY (e.g. 31/12/2025)" },
    { value: "MM/DD/YYYY", label: "MM/DD/YYYY (e.g. 12/31/2025)" },
    { value: "YYYY-MM-DD", label: "YYYY-MM-DD (e.g. 2025-12-31)" },
];
