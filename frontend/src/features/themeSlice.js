import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    theme: "light",
    reduceMotion: false,
};

const getSystemTheme = () => 
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

const applyThemeToDOM = (theme) => {
    if (theme === 'dark' || (theme === 'system' && getSystemTheme() === 'dark')) {
        document.documentElement.classList.add("dark");
    } else {
        document.documentElement.classList.remove("dark");
    }
};

const applyReduceMotionToDOM = (reduceMotion) => {
    if (reduceMotion) {
        document.body.classList.add("reduce-motion");
    } else {
        document.body.classList.remove("reduce-motion");
    }
};

const themeSlice = createSlice({
    name: "theme",
    initialState,
    reducers: {
        toggleTheme: (state) => {
            const theme = state.theme === "light" ? "dark" : "light";
            localStorage.setItem("theme", theme);
            applyThemeToDOM(theme);
            state.theme = theme;
        },
        setTheme: (state, action) => {
            state.theme = action.payload;
            localStorage.setItem("theme", action.payload);
            applyThemeToDOM(action.payload);
        },
        setReduceMotion: (state, action) => {
            state.reduceMotion = action.payload;
            localStorage.setItem("reduceMotion", action.payload);
            applyReduceMotionToDOM(action.payload);
        },
        loadTheme: (state) => {
            const theme = localStorage.getItem("theme") || "system";
            const reduceMotion = localStorage.getItem("reduceMotion") === "true";
            state.theme = theme;
            state.reduceMotion = reduceMotion;
            applyThemeToDOM(theme);
            applyReduceMotionToDOM(reduceMotion);
        },
    },
});

export const { toggleTheme, setTheme, setReduceMotion, loadTheme } = themeSlice.actions;
export default themeSlice.reducer;