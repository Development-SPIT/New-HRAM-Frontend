export interface Currency {
    code: string;
    symbol: string;
    name: string;
    decimalPlaces: number;
    format: string;
    label: string;
}

export const CURRENCIES: Currency[] = [
    {
        code: "USD",
        symbol: "$",
        name: "US Dollar",
        decimalPlaces: 2,
        format: "1,234.56",
        label: "USD - US Dollar",
    },
    {
        code: "INR",
        symbol: "₹",
        name: "Indian Rupee",
        decimalPlaces: 2,
        format: "1,23,456.78",
        label: "INR - Indian Rupee",
    },
    {
        code: "EUR",
        symbol: "€",
        name: "Euro",
        decimalPlaces: 2,
        format: "1.234,56",
        label: "EUR - Euro",
    },
    {
        code: "GBP",
        symbol: "£",
        name: "British Pound",
        decimalPlaces: 2,
        format: "1,234.56",
        label: "GBP - British Pound",
    },
];