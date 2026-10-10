import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY. Copy .env.example to .env and fill them in."
  );
}

const REMEMBER_KEY = "lto-remember-me";

// The last choice on this device, so the checkbox starts where the user left it.
export function getRememberMe() {
  try {
    return localStorage.getItem(REMEMBER_KEY) !== "0";
  } catch {
    return true;
  }
}

export function setRememberMe(remember) {
  try {
    localStorage.setItem(REMEMBER_KEY, remember ? "1" : "0");
  } catch {
    // Storage is blocked (e.g. private mode), so the session just won't persist.
  }
}

// "Remember me" keeps the session in localStorage so it survives closing the
// app; otherwise it lives in sessionStorage and ends with the browser session.
function sessionStore() {
  try {
    return localStorage.getItem(REMEMBER_KEY) === "0" ? sessionStorage : localStorage;
  } catch {
    return undefined;
  }
}

const authStorage = {
  getItem: (key) => sessionStore()?.getItem(key) ?? null,
  setItem: (key, value) => sessionStore()?.setItem(key, value),
  removeItem: (key) => {
    try {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    } catch {
      // Storage is blocked; nothing to remove.
    }
  },
};

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { storage: authStorage },
});
