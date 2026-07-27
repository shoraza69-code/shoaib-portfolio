/*
=========================================================
                CONVERSATION MEMORY
        AI Portfolio Assistant
=========================================================
*/

class MemoryManager {

    constructor(maxHistory = AI_CONFIG.MAX_HISTORY) {

        this.maxHistory = maxHistory;

        this.history = [];

        this.currentTopic = null;

    }

    /*
    ==========================================
            Add Message
    ==========================================
    */

    add(role, message) {

        this.history.push({

            role,

            content: message,

            time: new Date()

        });

        if (this.history.length > this.maxHistory) {

            this.history.shift();

        }

    }

    /*
    ==========================================
            Set Topic
    ==========================================
    */

    setTopic(topic) {

        this.currentTopic = topic;

    }

    /*
    ==========================================
            Get Topic
    ==========================================
    */

    getTopic() {

        return this.currentTopic;

    }

    /*
    ==========================================
            Get History
    ==========================================
    */

    getHistory() {

        return [...this.history];

    }

    /*
    ==========================================
            Get Last User Message
    ==========================================
    */

    lastUserMessage() {

        const users = this.history.filter(

            item => item.role === "user"

        );

        if (!users.length) {

            return "";

        }

        return users[users.length - 1].content;

    }

    /*
    ==========================================
            Get Last AI Message
    ==========================================
    */

    lastAssistantMessage() {

        const ai = this.history.filter(

            item => item.role === "assistant"

        );

        if (!ai.length) {

            return "";

        }

        return ai[ai.length - 1].content;

    }

    /*
    ==========================================
            Clear Memory
    ==========================================
    */

    clear() {

        this.history = [];

        this.currentTopic = null;

    }

    /*
    ==========================================
            Export for OpenRouter
    ==========================================
    */

    exportMessages() {

        return this.history.map(item => ({

            role: item.role,

            content: item.content

        }));

    }

    /*
    ==========================================
            Total Messages
    ==========================================
    */

    count() {

        return this.history.length;

    }

}

const memory = new MemoryManager();