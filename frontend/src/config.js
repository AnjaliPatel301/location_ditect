// Backend ka URL. Local dev me khali chhodo (Vite proxy /api ko
// localhost:4000 pe bhej deta hai). Netlify par deploy karte waqt
// VITE_API_URL = apne Render backend ka URL set karo.
export const API = import.meta.env.VITE_API_URL || '';
