/* Light unless dark was chosen here. */
export const THEME_KEY = "admin-theme";

/* runs before the first paint, so a dark choice never flashes light */
export const themeScript = `try{if(localStorage.getItem("${THEME_KEY}")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;
