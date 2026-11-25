const KEY = "bisho-my-orders";
export const rememberOrder = (no: number, phone: string) => { try { const m = JSON.parse(localStorage.getItem(KEY) || "{}"); m[no] = phone; localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* empty */ } };
export const phoneForOrder = (no: number): string | undefined => { try { return JSON.parse(localStorage.getItem(KEY) || "{}")[no]; } catch { return undefined; } };
