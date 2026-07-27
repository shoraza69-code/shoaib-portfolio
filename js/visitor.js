/*
=========================================================
            VISITOR MANAGEMENT SYSTEM
    Handle visitor data collection and personalization
=========================================================
*/

class VisitorManager {

    constructor() {
        this.visitorKey = 'portfolio_visitor_data';
        this.visitedKey = 'portfolio_visited';
        this.visitorData = null;
        this.init();
    }

    /*
    ==========================================
        Initialize Visitor System
    ==========================================
    */

    init() {
        // Check if visitor has already submitted their info
        const hasVisited = localStorage.getItem(this.visitedKey);
        
        if (!hasVisited) {
            this.showVisitorModal();
        } else {
            this.loadVisitorData();
            this.hideVisitorModal();
        }
    }

    /*
    ==========================================
        Show Visitor Modal
    ==========================================
    */

    showVisitorModal() {
        const modal = document.getElementById('visitor-modal');
        const form = document.getElementById('visitor-form');
        const skipBtn = document.getElementById('skip-visitor-form');

        if (modal) {
            modal.classList.add('active');
        }

        if (form) {
            form.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        if (skipBtn) {
            skipBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.hideVisitorModal();
            });
        }
    }

    /*
    ==========================================
        Hide Visitor Modal
    ==========================================
    */

    hideVisitorModal() {
        const modal = document.getElementById('visitor-modal');
        if (modal) {
            modal.classList.remove('active');
            setTimeout(() => {
                modal.style.display = 'none';
            }, 300);
        }
    }

    /*
    ==========================================
        Handle Form Submission
    ==========================================
    */

    handleSubmit(e) {
        e.preventDefault();

        const name = document.getElementById('visitor-name').value;
        const email = document.getElementById('visitor-email').value;
        const company = document.getElementById('visitor-company').value;

        this.visitorData = {
            name: name,
            email: email,
            company: company,
            visitDate: new Date().toISOString(),
            id: this.generateId()
        };

        this.saveVisitorData();
        this.hideVisitorModal();
        this.updateChatGreeting();
    }

    /*
    ==========================================
        Save Visitor Data
    ==========================================
    */

    saveVisitorData() {
        localStorage.setItem(this.visitedKey, 'true');
        localStorage.setItem(this.visitorKey, JSON.stringify(this.visitorData));
        console.log('✓ Visitor data saved:', this.visitorData);
    }

    /*
    ==========================================
        Load Visitor Data
    ==========================================
    */

    loadVisitorData() {
        const data = localStorage.getItem(this.visitorKey);
        if (data) {
            this.visitorData = JSON.parse(data);
            console.log('✓ Visitor data loaded:', this.visitorData);
        }
    }

    /*
    ==========================================
        Update Chat Greeting
    ==========================================
    */

    updateChatGreeting() {
        const greetingText = document.getElementById('greeting-text');
        if (greetingText && this.visitorData) {
            const firstName = this.visitorData.name.split(' ')[0];
            greetingText.innerHTML = `👋 Hi <strong>${firstName}</strong>! I'm Shoaib's AI portfolio assistant. 
                <br><br>
                Ask me anything about his background, skills, or projects &mdash; 
                <strong>in any language you like</strong>, I'll reply in the same one. 🌐`;
        }
    }

    /*
    ==========================================
        Generate Unique ID
    ==========================================
    */

    generateId() {
        return 'visitor_' + Math.random().toString(36).substr(2, 9);
    }

    /*
    ==========================================
        Get Visitor Name
    ==========================================
    */

    getVisitorName() {
        if (this.visitorData) {
            return this.visitorData.name;
        }
        return 'Guest';
    }

    /*
    ==========================================
        Get All Visitor Data
    ==========================================
    */

    getVisitorData() {
        return this.visitorData;
    }

    /*
    ==========================================
        Clear Visitor Data
    ==========================================
    */

    clearVisitorData() {
        localStorage.removeItem(this.visitedKey);
        localStorage.removeItem(this.visitorKey);
        this.visitorData = null;
        console.log('✓ Visitor data cleared');
    }

}

// Initialize Visitor Manager
window.visitorManager = new VisitorManager();
