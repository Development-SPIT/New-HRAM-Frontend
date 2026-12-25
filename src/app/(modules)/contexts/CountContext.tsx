import { createContext, useContext, useState } from "react";

type CountKeys = "branches" | "departments" | "users";

interface CountState {
    users: number;
    departments: number;
    branches: number;
}

interface CountContextType {
    counts: CountState;
    increment: (key: CountKeys) => void;
    decrement: (key: CountKeys) => void;
    reset: (key: CountKeys) => void;
}

const CountContext = createContext<CountContextType | null>(null);

export const CountProvider = ({ children }: { children: React.ReactNode }) => {

    const [state, setState] = useState<CountState>({
        users: 0,
        departments: 0,
        branches: 0,
    });

    const increment = (key: CountKeys) => {
        setState(prev => ({ ...prev, [key]: prev[key] + 1 }));
    };

    const decrement = (key: CountKeys) => {
        setState(prev => ({ ...prev, [key]: prev[key] - 1 }));
    };

    const reset = (key: CountKeys) => {
        setState(prev => ({ ...prev, [key]: 0 }));
    };

    return (
        <CountContext.Provider value={{ counts: state, increment, decrement, reset }}>
            {children}
        </CountContext.Provider>
    );
};

export const useCount = () => {
    const ctx = useContext(CountContext);
    if (!ctx) throw new Error("useCount must be used inside CountProvider");
    return ctx;
};
