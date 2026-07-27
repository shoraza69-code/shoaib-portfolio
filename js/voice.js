/*
=========================================================
                VOICE CONTROLLER
        Speech-to-Text (input) + Text-to-Speech (output)
=========================================================
*/

class VoiceController {

    constructor() {

        this.recognition = null;
        this.isListening = false;
        this.speechEnabled = false; // voice reply OFF by default
        this.supportsSTT = "webkitSpeechRecognition" in window || "SpeechRecognition" in window;
        this.supportsTTS = "speechSynthesis" in window;

        if (this.supportsSTT) {

            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = "en-US";

        }

    }

    /*
    ==========================================
            Start Listening
    ==========================================
    */

    listen(onResult, onEnd) {

        if (!this.supportsSTT || this.isListening) {
            return;
        }

        this.isListening = true;

        this.recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            onResult(transcript);
        };

        this.recognition.onerror = () => {
            this.isListening = false;
            if (onEnd) onEnd();
        };

        this.recognition.onend = () => {
            this.isListening = false;
            if (onEnd) onEnd();
        };

        try {
            this.recognition.start();
        } catch (e) {
            this.isListening = false;
            if (onEnd) onEnd();
        }

    }

    stopListening() {

        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }

    }

    /*
    ==========================================
            Speak Text (strips markdown/emojis
            symbols that sound bad when read aloud)
    ==========================================
    */

    speak(text) {

        if (!this.supportsTTS || !this.speechEnabled || !text) {
            return;
        }

        window.speechSynthesis.cancel();

        const clean = text
            .replace(/[*_#`]/g, "")
            .replace(/https?:\/\/\S+/g, "")
            .trim();

        if (!clean) {
            return;
        }

        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.rate = 1;
        utterance.pitch = 1;
        window.speechSynthesis.speak(utterance);

    }

    stopSpeaking() {
        if (this.supportsTTS) {
            window.speechSynthesis.cancel();
        }
    }

    toggleSpeech() {
        this.speechEnabled = !this.speechEnabled;
        if (!this.speechEnabled) {
            this.stopSpeaking();
        }
        return this.speechEnabled;
    }

}

const voice = new VoiceController();
