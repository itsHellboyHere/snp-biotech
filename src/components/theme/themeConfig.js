// Theme ki chhoti baatein — server (head script) aur browser (themeStore) dono yahi padhte hain
export const THEME_KEY = "snp-theme";

// Phone browser ki upar wali patti — header ke rang se milti hui
export const THEME_COLORS = { light: "#ffffff", dark: "#1f2520" };

// Head mein sabse pehle chalti hai (React se pehle) — sahi rang turant, koi safed chamak nahi.
// Jaan-boojh ke chhoti aur purane browser wali JS (var, try/catch).
export const THEME_BOOT = `(function(){try{var c=localStorage.getItem("${THEME_KEY}");if(c!=="light"&&c!=="dark")c="system";var d=c==="dark"||(c==="system"&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.setAttribute("data-mode",d?"dark":"light");r.setAttribute("data-theme-choice",c);}catch(e){document.documentElement.setAttribute("data-mode","light")}})();`;
