import React, {useEffect, useState} from 'react';

export function urlToId(url: string) {
    return url.split('/').slice(-2)[0];
}

export function usePersistentState<Type>(key: string, initialState: Type | (() => Type)): [Type, React.Dispatch<React.SetStateAction<Type>>] {
    const prefixedKey = 'use-persistent-state-' + key
    // read key from local storage if not found use default value
    const [value, setValue] = useState<Type>(() => {
        const storedValue = localStorage.getItem(prefixedKey);
        if (storedValue === null) {
            if (typeof initialState === 'function') {
                return (initialState as () => Type)();
            } else {
                return initialState;
            }
        } else {
            return JSON.parse(storedValue);
        }
    });
    // update local storage when value changes
    useEffect(() => {
        localStorage.setItem(prefixedKey, JSON.stringify(value));
    }, [value, prefixedKey]);
    return [value, setValue];
}

export function normalizeText(s: string): string {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()
}

export function ceilToStep(value: number, step: number): number {
    return Math.max(step, Math.ceil(value / step) * step)
}

export function getCookie(key: string) {
    const b = document.cookie.match("(^|;)\\s*" + key + "\\s*=\\s*([^;]+)");
    return b ? b.pop() : "";
}

