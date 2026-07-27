/*
=========================================================
                CHAT CONTROLLER
        AI Portfolio Assistant
=========================================================
*/

class ChatController {

    constructor() {

        this.loading = false;

    }

  /*
==========================================
        Initialize
==========================================
*/

async initialize() {

    await knowledgeEngine.initialize();

    console.log("AI Assistant Ready");

}

    /*
    ==========================================
            Send Message
    ==========================================
    */

    async send(question) {

        if (!question.trim()) {

            return null;

        }

        if (this.loading) {

            return null;

        }

        this.loading = true;

        try {

            // Save User Message

            memory.add("user", question);

            // Get AI Response

            const answer = await ai.send(question);

            // Save AI Response

            memory.add("assistant", answer);

            return answer;

        }

        catch (error) {

            console.error(error);

            return "Something went wrong. Please try again.";

        }

        finally {

            this.loading = false;

        }

    }

    /*
    ==========================================
            Reset Conversation
    ==========================================
    */

    clear() {

        memory.clear();

    }

    /*
    ==========================================
            History
    ==========================================
    */

    history() {

        return memory.getHistory();

    }

}

const chat = new ChatController();