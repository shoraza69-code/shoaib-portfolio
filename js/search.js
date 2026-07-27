/*
=========================================================
                SEARCH ENGINE
        AI Portfolio Assistant
=========================================================
*/

class SearchEngine {

    constructor(knowledgeEngine) {

        this.knowledge = knowledgeEngine;

    }

    /*
    ==========================================
            Calculate Score
    ==========================================
    */

calculateScore(question, item) {

    let score = 0;

    question = Utils.normalize(question);

    if (!item.keywords) return score;

    for (let keyword of item.keywords) {

        keyword = Utils.normalize(keyword);

        // Exact match
        if (question === keyword) {
            score += 100;
            continue;
        }

        // Full phrase match
        if (question.includes(keyword)) {
            score += 50;
            continue;
        }

        // Word matching
        const words = keyword.split(" ");

        let matched = 0;

        for (const word of words) {

            if (word.length < 3) continue;

            if (question.includes(word)) {
                matched++;
            }

        }

        score += matched * 5;
    }

    if (item.intent) {

        if (question.includes(item.intent.toLowerCase())) {

            score += 20;

        }

    }

    if (item.priority) {

        score += item.priority;

    }

    return score;
}

    /*
    ==========================================
            Find Best Matches
    ==========================================
    */
find(question, limit = 5) {

    if (!this.knowledge.entries || !this.knowledge.entries.length) {

        return [];

    }

    const results = [];

    this.knowledge.entries.forEach(item => {

        const score = this.calculateScore(question, item);

        if (score > 0) {

            results.push({

                score,

                item

            });

        }

    });

    results.sort((a, b) => b.score - a.score);

    return results.slice(0, limit);

}

    /*
    ==========================================
            Build Context
    ==========================================
    */

    buildContext(question) {

        const matches = this.find(question);

        if (!matches.length) {

            return "";

        }

        return matches

            .map(match => match.item.answer)

            .join("\n\n");

    }

    /*
    ==========================================
            Search Statistics
    ==========================================
    */

    stats(question) {

        const matches = this.find(question);

        return {

            question,

            matches: matches.length,

            results: matches

        };

    }

}

const searchEngine = new SearchEngine(knowledgeEngine);