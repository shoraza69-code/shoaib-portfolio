/*
=========================================================
                AI PORTFOLIO APP
        Main Application Controller
=========================================================
*/

class AIApplication {

    constructor() {

        this.initialized = false;

    }

    /*
    ==========================================
            Initialize Application
    ==========================================
    */

    async initialize() {

        try {

            console.log("=======================================");
            console.log("Loading AI Portfolio Assistant...");
            console.log("=======================================");

            // Load Knowledge Base

            await knowledgeEngine.initialize();

            console.log("✓ Knowledge Base Loaded");

            // Initialize Chat

            await chat.initialize();

            console.log("✓ Chat Controller Ready");

            // Initialize UI

            ui.start();

            console.log("✓ User Interface Ready");

            this.initialized = true;

            console.log("=======================================");
            console.log("AI Portfolio Assistant Ready 🚀");
            console.log("=======================================");

        }

        catch (error) {

            console.error(

                "Application Initialization Failed",

                error

            );

        }

    }

    /*
    ==========================================
            Application Status
    ==========================================
    */

    status() {

        return {

            initialized: this.initialized,

            knowledgeEntries: knowledgeEngine.knowledge.length,

            conversationHistory: memory.count(),

            model: AI_CONFIG.MODEL

        };

    }

    /*
    ==========================================
            Reset Application
    ==========================================
    */

    reset() {

        memory.clear();

        console.log("Conversation Reset");

    }

}

const app = new AIApplication();

/*
=========================================================
                Start Application
=========================================================
*/

document.addEventListener(

    "DOMContentLoaded",

    async () => {

        await app.initialize();

    }

);