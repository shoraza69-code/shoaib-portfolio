/*
=========================================================
                    UTILITY FUNCTIONS
        AI Portfolio Assistant v2
=========================================================
*/

const Utils = {

    /*
    ==========================================
        Normalize Text
    ==========================================
    */

    normalize(text = "") {

        return text
            .toString()
            .toLowerCase()
            .trim()
            .replace(/[^\w\s]/g, "")
            .replace(/\s+/g, " ");

    },

    /*
    ==========================================
        Remove Duplicate Spaces
    ==========================================
    */

    clean(text = "") {

        return text.replace(/\s+/g, " ").trim();

    },

    /*
    ==========================================
        Escape HTML
    ==========================================
    */

    escapeHTML(text = "") {

        const div = document.createElement("div");

        div.textContent = text;

        return div.innerHTML;

    },

    /*
    ==========================================
        Delay
    ==========================================
    */

    delay(ms = 1000) {

        return new Promise(resolve => setTimeout(resolve, ms));

    },

    /*
    ==========================================
        Random ID
    ==========================================
    */

    randomID(length = 12) {

        const chars =
            "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

        let result = "";

        for (let i = 0; i < length; i++) {

            result += chars.charAt(

                Math.floor(Math.random() * chars.length)

            );

        }

        return result;

    },

    /*
    ==========================================
        Current Time
    ==========================================
    */

    getTime() {

        return new Date().toLocaleTimeString([], {

            hour: "2-digit",

            minute: "2-digit"

        });

    },

    /*
    ==========================================
        Safe JSON Parse
    ==========================================
    */

    safeJSON(json) {

        try {

            return JSON.parse(json);

        }

        catch {

            return null;

        }

    },

    /*
    ==========================================
        Debounce
    ==========================================
    */

    debounce(callback, delay = 300) {

        let timer;

        return (...args) => {

            clearTimeout(timer);

            timer = setTimeout(() => {

                callback(...args);

            }, delay);

        };

    },

    /*
    ==========================================
        Capitalize
    ==========================================
    */

    capitalize(text = "") {

        return text.replace(

            /\b\w/g,

            char => char.toUpperCase()

        );

    },

    /*
    ==========================================
        Error Formatter
    ==========================================
    */

    formatError(error) {

        if (!error) {

            return "Unknown Error";

        }

        if (typeof error === "string") {

            return error;

        }

        return error.message || "Unexpected Error";

    }

};