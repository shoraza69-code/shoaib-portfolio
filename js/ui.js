/*
=========================================================
                UI CONTROLLER
        AI Portfolio Assistant
=========================================================
*/

class UIController {

    constructor() {

        /*====================================
                DOM ELEMENTS
        ====================================*/

        this.chatWindow = null;

        this.chatMessages = null;

        this.chatInput = null;

        this.sendButton = null;

        this.toggleButton = null;

        this.closeButton = null;

        this.micButton = null;

        this.speakerToggle = null;

        this.resetButton = null;

        this.suggestionsBar = null;

        /*====================================
                STATE
        ====================================*/

        this.isOpen = false;

        this.isSending = false;

        /*====================================
                QUICK SUGGESTIONS
        ====================================*/

        this.startTopics = [

            { label: "🙋 About Me", question: "Tell me about yourself." },
            { label: "🎓 Education", question: "What is your educational background?" },
            { label: "💻 Skills", question: "What are your technical skills?" },
            { label: "🚀 Projects", question: "Show me your best projects." },
            { label: "💼 Experience", question: "What is your work experience?" },
            { label: "🎯 Career Goals", question: "What are your career goals?" }

        ];

        this.followUpPools = {

            about: [
                "What are your strengths?",
                "Where are you based?",
                "What motivates you as a developer?"
            ],

            education: [
                "What did you specialize in?",
                "Any certifications you completed?",
                "What was your final CGPA?"
            ],

            skills: [
                "Which skill are you strongest in?",
                "Do you know any frameworks?",
                "What tools do you use daily?"
            ],

            projects: [
                "What was the biggest challenge in a project?",
                "Which project are you most proud of?",
                "Do you have a live demo of any project?"
            ],

            experience: [
                "What was your role in your last job?",
                "What did you learn from your experience?",
                "Have you worked in a team before?"
            ],

            general: [
                "How can I contact you?",
                "Are you open to freelance work?",
                "What makes you a good hire?",
                "Can I see your resume?"
            ]

        };

        this.usedQuestions = new Set();

    }

    /*
    =========================================
            INITIALIZE
    =========================================
    */

    init() {

        this.chatWindow = document.getElementById("ai-chat");

        this.chatMessages = document.getElementById("chat-messages");

        this.chatInput = document.getElementById("chat-input");

        this.sendButton = document.getElementById("send-btn");

        this.toggleButton = document.getElementById("ai-toggle");

        this.closeButton = document.getElementById("close-chat");

        this.micButton = document.getElementById("mic-btn");

        this.speakerToggle = document.getElementById("speaker-toggle");

        this.resetButton = document.getElementById("reset-chat");

        this.suggestionsBar = document.getElementById("quick-suggestions");

        if (

            !this.chatWindow ||

            !this.chatMessages ||

            !this.chatInput ||

            !this.sendButton ||

            !this.toggleButton ||

            !this.closeButton

        ) {

            console.error("AI Chat UI Elements Missing.");

            return;

        }

        this.attachEvents();

        console.log("UI Controller Ready");

    }

    /*
    =========================================
            EVENTS
    =========================================
    */

    attachEvents() {

        /* Open / Close */

        this.toggleButton.addEventListener(

            "click",

            () => this.toggleChat()

        );

        this.closeButton.addEventListener(

            "click",

            () => this.closeChat()

        );

        /* Reset / New Chat */

        if (this.resetButton) {

            this.resetButton.addEventListener(

                "click",

                () => this.clearMessages()

            );

        }

        /* Send Button */

        this.sendButton.addEventListener(

            "click",

            () => this.sendMessage()

        );

        /* Enter Key */

        this.chatInput.addEventListener(

            "keydown",

            (event) => {

                if (

                    event.key === "Enter"

                    &&

                    !event.shiftKey

                ) {

                    event.preventDefault();

                    this.sendMessage();

                }

            }

        );

        /* Mic Button (Voice Input) */

        if (this.micButton) {

            if (!voice.supportsSTT) {

                this.micButton.style.display = "none";

            } else {

                this.micButton.addEventListener(
                    "click",
                    () => this.toggleListening()
                );

            }

        }

        /* Speaker Toggle (Voice Output) */

        if (this.speakerToggle) {

            if (!voice.supportsTTS) {

                this.speakerToggle.style.display = "none";

            } else {

                this.speakerToggle.addEventListener(
                    "click",
                    () => this.toggleSpeaker()
                );

            }

        }

    }

    /*
    =========================================
            VOICE INPUT (MIC)
    =========================================
    */

    toggleListening() {

        if (voice.isListening) {

            voice.stopListening();
            return;

        }

        this.micButton.classList.add("listening");
        this.chatInput.placeholder = "Listening...";

        voice.listen(

            (transcript) => {

                this.chatInput.value = transcript;
                this.sendMessage();

            },

            () => {

                this.micButton.classList.remove("listening");
                this.chatInput.placeholder = "Ask me anything, in any language...";

            }

        );

    }

    /*
    =========================================
            VOICE OUTPUT (SPEAKER)
    =========================================
    */

    toggleSpeaker() {

        const enabled = voice.toggleSpeech();

        this.speakerToggle.classList.toggle("active", enabled);

        this.speakerToggle.innerHTML = enabled
            ? '<i class="fas fa-volume-up"></i>'
            : '<i class="fas fa-volume-mute"></i>';

    }

    /*
    =========================================
            OPEN CHAT
    =========================================
    */

    openChat() {

        this.chatWindow.classList.add("active");

        this.isOpen = true;

        setTimeout(() => {

            this.chatInput.focus();

        }, 300);

    }

    /*
    =========================================
            CLOSE CHAT
    =========================================
    */

    closeChat() {

        this.chatWindow.classList.remove("active");

        this.isOpen = false;

    }

    /*
    =========================================
            TOGGLE CHAT
    =========================================
    */

    toggleChat() {

        if (this.isOpen) {

            this.closeChat();

        }

        else {

            this.openChat();

        }

    }
    /*
    =========================================
            SEND MESSAGE
    =========================================
    */

    async sendMessage(presetText) {

        if (this.isSending) {

            return;

        }

        const question = (presetText ?? this.chatInput.value).trim();

        if (!question) {

            this.chatInput.focus();

            return;

        }

        this.isSending = true;

        this.setLoading(true);

        this.renderSuggestions([]);

        this.addMessage(

            "user",

            question

        );

        this.chatInput.value = "";

        this.showTyping();

        try {

            const answer = await chat.send(question);

            this.hideTyping();

            this.addMessage(

                "assistant",

                answer

            );

            voice.speak(answer);

            this.renderSuggestions(this.getFollowUps(question));

        }

        catch (error) {

            console.error(error);

            this.hideTyping();

            this.showError(

                "Sorry, something went wrong while contacting the AI."

            );

            this.renderSuggestions(this.getFollowUps(question));

        }

        finally {

            this.setLoading(false);

            this.isSending = false;

            this.chatInput.focus();

        }

    }

    /*
    =========================================
            SEND A QUICK / SUGGESTED QUESTION
    =========================================
    */

    sendQuick(question) {

        this.sendMessage(question);

    }

    /*
    =========================================
            RENDER QUICK SUGGESTION CHIPS
    =========================================
    */

    renderSuggestions(items) {

        if (!this.suggestionsBar) {

            return;

        }

        this.suggestionsBar.innerHTML = "";

        if (!items || !items.length) {

            this.suggestionsBar.classList.remove("visible");

            return;

        }

        items.forEach(item => {

            const chip = document.createElement("button");

            chip.type = "button";

            chip.className = "chip";

            chip.textContent = item.label || item.question || item;

            chip.addEventListener("click", () => {

                this.sendQuick(item.question || item);

            });

            this.suggestionsBar.appendChild(chip);

        });

        this.suggestionsBar.classList.add("visible");

    }

    /*
    =========================================
            INITIAL TOPIC CHIPS
    =========================================
    */

    renderStartSuggestions() {

        this.renderSuggestions(this.startTopics);

    }

    /*
    =========================================
            CONTEXTUAL FOLLOW-UP CHIPS
    =========================================
    */

    getFollowUps(lastQuestion) {

        const text = (lastQuestion || "").toLowerCase();

        let pool = this.followUpPools.general;

        if (/educat|study|degree|university|cgpa|academic/.test(text)) {

            pool = this.followUpPools.education;

        } else if (/skill|technolog|language|framework|tool/.test(text)) {

            pool = this.followUpPools.skills;

        } else if (/project/.test(text)) {

            pool = this.followUpPools.projects;

        } else if (/experience|work|job|role|career/.test(text)) {

            pool = this.followUpPools.experience;

        } else if (/about|yourself|who are you|introduce/.test(text)) {

            pool = this.followUpPools.about;

        }

        const fresh = pool.filter(q => !this.usedQuestions.has(q));

        const source = fresh.length ? fresh : pool;

        const picks = [...source]

            .sort(() => Math.random() - 0.5)

            .slice(0, 3)

            .map(question => ({ label: question, question }));

        picks.forEach(p => this.usedQuestions.add(p.question));

        return picks;

    }

    /*
    =========================================
            LOADING STATE
    =========================================
    */

    setLoading(status) {

        this.sendButton.disabled = status;

        this.chatInput.disabled = status;

        if (status) {

            this.sendButton.innerHTML =

                '<i class="fas fa-spinner fa-spin"></i>';

        }

        else {

            this.sendButton.innerHTML =

                '<i class="fas fa-paper-plane"></i>';

        }

    }

    /*
    =========================================
            ERROR MESSAGE
    =========================================
    */

    showError(message) {

        this.addMessage(

            "assistant",

            "⚠️ " + message

        );

    }

    /*
    =========================================
            CLEAR INPUT
    =========================================
    */

    clearInput() {

        this.chatInput.value = "";

        this.chatInput.focus();

    }

    /*
    =========================================
            ENABLE INPUT
    =========================================
    */

    enableInput() {

        this.chatInput.disabled = false;

        this.sendButton.disabled = false;

    }

    /*
    =========================================
            DISABLE INPUT
    =========================================
    */

    disableInput() {

        this.chatInput.disabled = true;

        this.sendButton.disabled = true;

    }

    /*
    =========================================
            RESET CHAT
    =========================================
    */

    resetChat() {

        this.chatMessages.innerHTML = "";

        if (

            typeof memory !== "undefined"

        ) {

            memory.clear();

        }

    }
	    /*
    =========================================
            ADD MESSAGE
    =========================================
    */

    addMessage(role, text) {

        const message = document.createElement("div");

        message.className = `message ${role}`;

        if (role === "assistant") {

            const avatar = document.createElement("div");

            avatar.className = "msg-avatar";

            avatar.innerHTML = '<i class="fas fa-wand-magic-sparkles"></i>';

            message.appendChild(avatar);

        }

        const bubble = document.createElement("div");

        bubble.className = "bubble";

        bubble.innerHTML = this.escapeHTML(text)
            .replace(/\n/g, "<br>");

        message.appendChild(bubble);

        this.chatMessages.appendChild(message);

        this.scrollToBottom();

    }

    /*
    =========================================
            SHOW TYPING
    =========================================
    */

    showTyping() {

        if (document.getElementById("typing")) {

            return;

        }

        const wrapper = document.createElement("div");

        wrapper.id = "typing";

        wrapper.className = "message assistant";

        wrapper.innerHTML = `

            <div class="msg-avatar"><i class="fas fa-wand-magic-sparkles"></i></div>

            <div class="bubble">

                <div class="typing">

                    <span></span>

                    <span></span>

                    <span></span>

                </div>

            </div>

        `;

        this.chatMessages.appendChild(wrapper);

        this.scrollToBottom();

    }

    /*
    =========================================
            HIDE TYPING
    =========================================
    */

    hideTyping() {

        const typing = document.getElementById("typing");

        if (typing) {

            typing.remove();

        }

    }

    /*
    =========================================
            AUTO SCROLL
    =========================================
    */

    scrollToBottom() {

        this.chatMessages.scrollTo({

            top: this.chatMessages.scrollHeight,

            behavior: "smooth"

        });

    }

    /*
    =========================================
            ESCAPE HTML
    =========================================
    */

    escapeHTML(text) {

        const div = document.createElement("div");

        div.textContent = text;

        return div.innerHTML;

    }

   /*
=========================================
        ADD WELCOME MESSAGE
=========================================
*/

addWelcomeMessage() {

    if (this.chatMessages.children.length > 0) {
        return;
    }

    let message;

    if (
        typeof visitorManager !== "undefined" &&
        visitorManager.getVisitorData()
    ) {

        const visitor = visitorManager.getVisitorData();
        const firstName = visitor.name.split(" ")[0];

        message =
`👋 Hi ${firstName}! I'm Muhammad Shoaib Raza's AI Assistant.

Ask me anything about my education, skills, projects, experience or career.

🌐 You can ask me in any language.`;

    } else {

        message =
`👋 Hello! I'm Muhammad Shoaib Raza's AI Assistant.

Ask me anything about my education, skills, projects, experience or career.

🌐 You can ask me in any language.`;

    }

    this.addMessage("assistant", message);

}

    /*
    =========================================
            CLEAR CHAT
    =========================================
    */

    clearMessages() {

        this.chatMessages.innerHTML = "";

        if (typeof memory !== "undefined") {

            memory.clear();

        }

        this.usedQuestions.clear();

        this.addWelcomeMessage();

        this.renderStartSuggestions();

    }
	    /*
    =========================================
            ESC KEY SUPPORT
    =========================================
    */

    bindKeyboardShortcuts() {

        document.addEventListener(

            "keydown",

            (event) => {

                if (

                    event.key === "Escape"

                    &&

                    this.isOpen

                ) {

                    this.closeChat();

                }

            }

        );

    }

    /*
    =========================================
            CLICK OUTSIDE
    =========================================
    */

    bindOutsideClick() {

        document.addEventListener(

            "click",

            (event) => {

                if (!this.isOpen) {

                    return;

                }

                /*
                    Use composedPath() instead of event.target.
                    Some of our own buttons (speaker icon swap,
                    quick-suggestion chips being cleared) remove
                    the clicked element from the DOM the instant
                    it's clicked. event.target would then be a
                    detached node and .contains() would wrongly
                    return false, closing the chat by accident.
                    composedPath() is captured at dispatch time,
                    so it stays accurate even if the node is
                    removed a moment later.
                */

                const path = typeof event.composedPath === "function"
                    ? event.composedPath()
                    : [event.target];

                const clickedInside =

                    path.includes(this.chatWindow) ||

                    path.includes(this.toggleButton);

                if (!clickedInside) {

                    this.closeChat();

                }

            }

        );

    }

    /*
    =========================================
            START UI
    =========================================
    */

    start() {

    this.init();

    this.bindKeyboardShortcuts();

    this.bindOutsideClick();

    this.addWelcomeMessage();

    this.renderStartSuggestions();

    // Update greeting if visitor data exists
    if (window.visitorManager) {

        visitorManager.updateChatGreeting();

    }

    console.log("✓ AI UI Started");

}

}

/*
=========================================================
                CREATE INSTANCE
=========================================================
*/

const ui = new UIController();