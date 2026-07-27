class OpenRouter {

    constructor() {

        this.url = AI_CONFIG.API_URL;

        this.localKey = AI_CONFIG.API_KEY;

    }

    async send(question) {

        try {

            const messages = promptBuilder.buildMessages(question);

            let response;

            // ==========================
            // LOCAL DEVELOPMENT
            // ==========================

            if (
                location.hostname === "localhost" ||
                location.hostname === "127.0.0.1"
            ) {

                response = await fetch(
                    "https://openrouter.ai/api/v1/chat/completions",
                    {

                        method: "POST",

                        headers: {

                            "Authorization": `Bearer ${this.localKey}`,

                            "Content-Type": "application/json",

                            "HTTP-Referer": window.location.origin,

                            "X-Title": "Muhammad Shoaib Portfolio"

                        },

                        body: JSON.stringify({

                            model: AI_CONFIG.MODEL,

                            messages,

                            temperature: AI_CONFIG.TEMPERATURE,

                            max_tokens: AI_CONFIG.MAX_TOKENS,

                            top_p: AI_CONFIG.TOP_P

                        })

                    }

                );

            }

            // ==========================
            // VERCEL / GITHUB DEPLOYMENT
            // ==========================

            else {

                response = await fetch(

                    "/api/chat",

                    {

                        method: "POST",

                        headers: {

                            "Content-Type":"application/json"

                        },

                        body: JSON.stringify({

                            model: AI_CONFIG.MODEL,

                            messages,

                            temperature: AI_CONFIG.TEMPERATURE,

                            max_tokens: AI_CONFIG.MAX_TOKENS,

                            top_p: AI_CONFIG.TOP_P

                        })

                    }

                );

            }

            const data = await response.json();

            if (!response.ok) {

                throw new Error(data.error || "API Error");

            }

            return data.choices[0].message.content;

        }

        catch (error) {

            console.error(error);

            return "Sorry, I'm unable to answer right now.";

        }

    }

}

const ai = new OpenRouter();