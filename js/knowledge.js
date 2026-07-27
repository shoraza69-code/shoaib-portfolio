/*
=========================================================
                KNOWLEDGE ENGINE v3
        AI Portfolio Assistant
=========================================================
*/

class KnowledgeEngine {

    constructor() {

        this.entries = [];

        this.loaded = false;

        this.files = [

            "knowledge/personal.json",
            "knowledge/education.json",
            "knowledge/technical_skills.json",
            "knowledge/projects.json",
            "knowledge/experience.json",
            "knowledge/services.json",
            "knowledge/professional_skills.json",
            "knowledge/achievements.json",
            "knowledge/career.json",
            "knowledge/interview.json"

        ];

    }

    /*
    ==========================================
            Load All Knowledge Files
    ==========================================
    */

    async initialize() {

        this.entries = [];

        console.log("Loading Knowledge Base...");

        for (const file of this.files) {

            await this.loadFile(file);

        }

        this.removeDuplicates();

        this.loaded = true;

        console.log(

            `Knowledge Ready : ${this.entries.length} Entries`

        );

    }

    /*
    ==========================================
            Load Single JSON File
    ==========================================
    */

    async loadFile(file) {

        try {

            const response = await fetch(file);

            if (!response.ok) {

                console.warn(`Missing : ${file}`);

                return;

            }

            const json = await response.json();

            if (!Array.isArray(json)) {

                console.warn(`${file} is not an array.`);

                return;

            }

            for (const item of json) {

                if (this.validate(item)) {

                    this.entries.push(item);

                }

            }

        }

        catch (error) {

            console.error(

                `Error loading ${file}`,

                error

            );

        }

    }

    /*
    ==========================================
            Validate Entry
    ==========================================
    */

    validate(item) {

        return (

            item &&

            item.id &&

            item.answer &&

            Array.isArray(item.keywords)

        );

    }

    /*
    ==========================================
            Remove Duplicate Entries
    ==========================================
    */

    removeDuplicates() {

        const unique = new Map();

        for (const item of this.entries) {

            if (!unique.has(item.id)) {

                unique.set(item.id, item);

            }

        }

        this.entries = [...unique.values()];

    }

}

const knowledgeEngine = new KnowledgeEngine();
