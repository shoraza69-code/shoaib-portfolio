<?php

declare(strict_types=1);

session_start();

header("Content-Type: application/json; charset=UTF-8");
header("X-Content-Type-Options: nosniff");
header("X-Frame-Options: SAMEORIGIN");
header("Referrer-Policy: no-referrer");

require_once __DIR__ . "/config.php";

/*==========================================================
                    CONFIGURATION
==========================================================*/

const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY        = 30;
const MIN_WORD_LENGTH    = 2;

/*==========================================================
                    RESPONSE FUNCTION
==========================================================*/

function respond(string $reply): void
{
    echo json_encode(
        [
            "reply" => trim($reply)
        ],
        JSON_UNESCAPED_UNICODE |
        JSON_UNESCAPED_SLASHES
    );

    exit;
}

/*==========================================================
                    READ REQUEST
==========================================================*/

$rawInput = file_get_contents("php://input");

if ($rawInput === false) {
    respond("Unable to read request.");
}

$request = json_decode($rawInput, true);

if (!is_array($request)) {
    respond("Invalid request.");
}

$message = trim($request["message"] ?? "");

if ($message === "") {
    respond("Please enter a message.");
}

if (mb_strlen($message) > MAX_MESSAGE_LENGTH) {
    respond("Message is too long.");
}

/*==========================================================
                    LOAD PORTFOLIO
==========================================================*/

$portfolioFile = __DIR__ . "/portfolio.json";

if (!file_exists($portfolioFile)) {
    respond("portfolio.json not found.");
}

$portfolio = json_decode(
    file_get_contents($portfolioFile),
    true
);

if (
    json_last_error() !== JSON_ERROR_NONE ||
    !is_array($portfolio)
) {
    respond("Invalid portfolio.json");
}

/*==========================================================
                    CHAT HISTORY
==========================================================*/

if (!isset($_SESSION["chat_history"])) {
    $_SESSION["chat_history"] = [];
}

/*==========================================================
                    NORMALIZE TEXT
==========================================================*/

function normalize(string $text): string
{
    $text = mb_strtolower($text);

    $text = preg_replace(
        '/[^\p{L}\p{N}\s]/u',
        ' ',
        $text
    );

    $text = preg_replace(
        '/\s+/',
        ' ',
        $text
    );

    return trim($text);
}

$q = normalize($message);

/*==========================================================
                    SAFE VALUE
==========================================================*/

function value(
    array $array,
    string $key,
    $default = ""
)
{
    return $array[$key] ?? $default;
}

/*==========================================================
                    BULLET FORMAT
==========================================================*/

function bullets(array $items): string
{
    if (empty($items)) {
        return "";
    }

    return "• " . implode("\n• ", $items);
}

/*==========================================================
                CONTAINS ANY KEYWORD
==========================================================*/

function containsAny(
    string $text,
    array $keywords
): bool {

    foreach ($keywords as $keyword) {

        if (
            str_contains(
                $text,
                normalize($keyword)
            )
        ) {

            return true;

        }

    }

    return false;
}

/*==========================================================
                TYPO MATCHING
==========================================================*/

function typoMatch(
    string $text,
    array $keywords,
    int $distance = 1
): bool {

    $words = explode(" ", $text);

    foreach ($words as $word) {

        if (
            strlen($word) < MIN_WORD_LENGTH
        ) {
            continue;
        }

        foreach ($keywords as $keyword) {

            if (
                levenshtein(
                    $word,
                    normalize($keyword)
                ) <= $distance
            ) {

                return true;

            }

        }

    }

    return false;
}

/*==========================================================
                    SMART MATCH
==========================================================*/

function matches(
    string $text,
    array $keywords
): bool {

    return
        containsAny($text, $keywords)
        ||
        typoMatch($text, $keywords);

}

/*==========================================================
                SAFE ARRAY TO TEXT
==========================================================*/

function arrayToText(array $items): string
{
    $text = "";

    foreach ($items as $item) {

        if (is_array($item)) {

            $text .= arrayToText($item);

        } else {

            $text .= $item . "\n";

        }

    }

    return trim($text);
}

/*==========================================================
                FORMAT PROJECTS
==========================================================*/

function formatProjects(array $projects): string
{
    if (empty($projects)) {

        return "No projects available.";

    }

    $reply = "🚀 Projects\n\n";

    foreach ($projects as $project) {

        $reply .= "📌 ";

        $reply .= value(
            $project,
            "name",
            "Untitled Project"
        );

        $reply .= "\n";

        $reply .= value(
            $project,
            "description"
        );

        $reply .= "\n";

        if (
            !empty($project["technologies"])
        ) {

            $reply .= "\nTechnologies\n";

            foreach (
                $project["technologies"]
                as
                $technology
            ) {

                $reply .= "• ";

                $reply .= $technology;

                $reply .= "\n";

            }

        }

        $reply .= "\n";

    }

    return trim($reply);
}

/*==========================================================
                FLATTEN PORTFOLIO
==========================================================*/

function flattenPortfolio(
    array $array,
    string $prefix = ""
): array {

    $output = [];

    foreach ($array as $key => $value) {

        $current = $prefix === ""
            ? $key
            : $prefix . "." . $key;

        if (is_array($value)) {

            $output = array_merge(
                $output,
                flattenPortfolio(
                    $value,
                    $current
                )
            );

        } else {

            $output[$current] = (string)$value;

        }

    }

    return $output;
}

/*==========================================================
                WORD TOKENIZER
==========================================================*/

function tokenize(
    string $text
): array {

    $text = normalize($text);

    $words = explode(" ", $text);

    return array_values(

        array_filter(

            $words,

            fn($word) =>
                strlen($word) >= MIN_WORD_LENGTH

        )

    );

}
/*==========================================================
                    INTENT KEYWORDS
==========================================================*/

$INTENTS = [

    "assistant" => [
        "who are you",
        "introduce yourself",
        "yourself",
        "your name",
        "assistant",
        "ai",
        "chatbot",
        "who made you"
    ],

    "about" => [
        "about",
        "about shoaib",
        "tell me about shoaib",
        "tell me about yourself",
        "profile",
        "bio",
        "summary",
        "information",
        "personal"
    ],

    "education" => [
        "education",
        "study",
        "studied",
        "academic",
        "academics",
        "qualification",
        "degree",
        "college",
        "university",
        "semester",
        "cgpa",
        "graduation",
        "bscs"
    ],

    "skills" => [
        "skill",
        "skills",
        "technical",
        "technology",
        "technologies",
        "language",
        "languages",
        "php",
        "mysql",
        "javascript",
        "html",
        "css",
        "bootstrap",
        "c++",
        "c",
        "python",
        "ai",
        "machine learning",
        "database",
        "backend",
        "frontend"
    ],

    "projects" => [
        "project",
        "projects",
        "system",
        "website",
        "application",
        "software",
        "portfolio",
        "work"
    ],

    "experience" => [
        "experience",
        "job",
        "work experience",
        "internship",
        "professional"
    ],

    "contact" => [
        "contact",
        "email",
        "mail",
        "phone",
        "mobile",
        "github",
        "linkedin",
        "address",
        "location"
    ],

    "resume" => [
        "resume",
        "cv",
        "curriculum vitae",
        "download cv",
        "download resume"
    ],

    "future" => [
        "future",
        "future plan",
        "future plans",
        "goal",
        "career goal",
        "mission",
        "vision",
        "dream"
    ],

    "certificates" => [
        "certificate",
        "certificates",
        "certification",
        "certifications"
    ]

];

/*==========================================================
                    DETECT INTENT
==========================================================*/

$currentIntent = null;

foreach ($INTENTS as $intent => $keywords) {

    if (matches($q, $keywords)) {

        $currentIntent = $intent;

        $_SESSION["last_intent"] = $intent;

        break;

    }

}

/*==========================================================
                CONTEXT MEMORY
==========================================================*/

if (

    $currentIntent === null &&
    isset($_SESSION["last_intent"])

) {

    $currentIntent = $_SESSION["last_intent"];

}

/*==========================================================
                LOCAL RESPONSES
==========================================================*/

switch ($currentIntent) {

    case "assistant":

        respond(

            "👋 I am " .

            value(
                $portfolio["personal"],
                "assistant_name"
            )

            .

            ", the official AI assistant of "

            .

            value(
                $portfolio["personal"],
                "name"
            )

            .

            ". I can answer questions about education, projects, skills, experience, achievements, contact information and career goals."

        );

    case "about":

        respond(

            value(
                $portfolio["about"],
                "detailed"
            )

        );

    case "education":

        $reply = "";

        $reply .= "🎓 Degree\n";

        $reply .= value(
            $portfolio["education"],
            "degree"
        );

        $reply .= "\n\n";

        $reply .= "🏫 University\n";

        $reply .= value(
            $portfolio["education"],
            "university"
        );

        $reply .= "\n\n";

        $reply .= "📚 Semester\n";

        $reply .= value(
            $portfolio["education"],
            "semester"
        );

        $reply .= "\n\n";

        $reply .= "⭐ CGPA\n";

        $reply .= value(
            $portfolio["education"],
            "cgpa"
        );

        respond($reply);

    case "skills":

        $reply = "💻 Technical Skills\n\n";

        foreach (

            value(
                $portfolio,
                "technical_skills",
                []
            )

            as

            $category => $items

        ) {

            if (!is_array($items)) {

                continue;

            }

            $reply .= ucwords(

                str_replace(

                    "_",

                    " ",

                    $category

                )

            );

            $reply .= "\n";

            foreach ($items as $item) {

                $reply .= "• " . $item . "\n";

            }

            $reply .= "\n";

        }

        respond(trim($reply));

    case "projects":

        respond(

            formatProjects(

                value(
                    $portfolio,
                    "projects",
                    []
                )

            )

        );

    case "future":

        $reply = "";

        if (!empty($portfolio["about"]["career_goal"])) {

            $reply .= "🎯 Career Goal\n";

            $reply .= $portfolio["about"]["career_goal"];

            $reply .= "\n\n";

        }

        if (!empty($portfolio["about"]["mission"])) {

            $reply .= "🚀 Mission\n";

            $reply .= $portfolio["about"]["mission"];

            $reply .= "\n\n";

        }

        if (!empty($portfolio["about"]["future_plan"])) {

            $reply .= "📈 Future Plans\n";

            $reply .= bullets(
                $portfolio["about"]["future_plan"]
            );

        }

        respond(trim($reply));
		    case "experience":

        if (

            isset($portfolio["experience"]) &&
            is_array($portfolio["experience"]) &&
            count($portfolio["experience"]) > 0

        ) {

            respond(

                "💼 Experience\n\n" .

                bullets($portfolio["experience"])

            );

        }

        respond(

            "💼 Muhammad Shoaib Raza is currently building real-world software and AI projects while expanding his professional experience."

        );



    case "resume":

        respond(

            "📄 Resume\n\n" .

            "You can download Muhammad Shoaib Raza's latest CV from the Resume section of this portfolio."

        );



    case "contact":

        $contact = value($portfolio, "contact", []);

        $reply = "📞 Contact Information\n\n";

        if (!empty($contact["email"])) {

            $reply .= "📧 Email\n";

            $reply .= $contact["email"] . "\n\n";

        }

        if (!empty($contact["phone"])) {

            $reply .= "📱 Phone\n";

            $reply .= $contact["phone"] . "\n\n";

        }

        if (!empty($contact["location"])) {

            $reply .= "📍 Location\n";

            $reply .= $contact["location"] . "\n\n";

        }

        if (!empty($contact["github"])) {

            $reply .= "💻 GitHub\n";

            $reply .= $contact["github"] . "\n\n";

        }

        if (!empty($contact["linkedin"])) {

            $reply .= "🔗 LinkedIn\n";

            $reply .= $contact["linkedin"] . "\n\n";

        }

        respond(trim($reply));



    case "certificates":

        if (

            isset($portfolio["certificates"]) &&
            is_array($portfolio["certificates"]) &&
            count($portfolio["certificates"]) > 0

        ) {

            $reply = "🏆 Certificates\n\n";

            foreach ($portfolio["certificates"] as $certificate) {

                if (is_array($certificate)) {

                    $reply .= "📜 ";

                    $reply .= value($certificate, "title");

                    if (!empty($certificate["organization"])) {

                        $reply .= " - ";

                        $reply .= $certificate["organization"];

                    }

                    $reply .= "\n";

                } else {

                    $reply .= "• " . $certificate . "\n";

                }

            }

            respond(trim($reply));

        }

        respond("No certificates found.");

}

/*==========================================================
            CONTINUE TO SMART KNOWLEDGE SEARCH
==========================================================*/
/*==========================================================
            SMART KNOWLEDGE SEARCH ENGINE
==========================================================*/

function searchPortfolio(array $portfolio, string $question): ?string
{
    $questionWords = tokenize($question);

    $knowledge = flattenPortfolio($portfolio);

    $bestScore = 0;
    $bestTitle = "";
    $bestAnswer = "";

    foreach ($knowledge as $key => $value) {

        $text = normalize($key . " " . $value);

        $score = 0;

        foreach ($questionWords as $word) {

            if (strlen($word) < MIN_WORD_LENGTH) {
                continue;
            }

            if (str_contains($text, $word)) {

                $score += 5;

                continue;

            }

            foreach (explode(" ", $text) as $token) {

                if (levenshtein($word, $token) <= 1) {

                    $score += 3;

                    break;

                }

            }

        }

        if ($score > $bestScore) {

            $bestScore = $score;

            $bestTitle = $key;

            $bestAnswer = $value;

        }

    }

    if ($bestScore < 5) {

        return null;

    }

    $title = ucwords(

        str_replace(

            "_",

            " ",

            basename(

                str_replace(".", "/", $bestTitle)

            )

        )

    );

    return "📌 " . $title . "\n\n" . $bestAnswer;

}

/*==========================================================
            FAQ RESPONSES
==========================================================*/

$FAQ = [

    "hello" =>
        "👋 Hello! I'm Shoaib AI. Ask me anything about Muhammad Shoaib Raza.",

    "hi" =>
        "👋 Hi! How can I help you today?",

    "hey" =>
        "👋 Hey! Welcome to Muhammad Shoaib Raza's portfolio.",

    "thanks" =>
        "😊 You're welcome!",

    "thank you" =>
        "😊 Happy to help!",

    "bye" =>
        "👋 Goodbye! Have a wonderful day.",

    "goodbye" =>
        "👋 See you again!",

    "how are you" =>
        "🤖 I'm doing great! Ready to answer your questions."

];

foreach ($FAQ as $keyword => $answer) {

    if (matches($q, [$keyword])) {

        respond($answer);

    }

}

/*==========================================================
            SEARCH COMPLETE PORTFOLIO
==========================================================*/

$knowledgeReply = searchPortfolio(

    $portfolio,

    $message

);

if ($knowledgeReply !== null) {

    respond($knowledgeReply);

}

/*==========================================================
        BUILD OPENROUTER CHAT HISTORY
==========================================================*/

$systemPrompt = file_get_contents(

    __DIR__ . "/system_prompt.txt"

);

$knowledge = json_encode(

    $portfolio,

    JSON_PRETTY_PRINT |
    JSON_UNESCAPED_UNICODE

);

$messages = [];

$messages[] = [

    "role" => "system",

    "content" =>

        $systemPrompt .

        "\n\nPortfolio Knowledge:\n\n" .

        $knowledge

];

foreach ($_SESSION["chat_history"] as $chat) {

    $messages[] = $chat;

}

$messages[] = [

    "role" => "user",

    "content" => $message

];
/*==========================================================
                OPENROUTER REQUEST
==========================================================*/

$request = [

    "model" => AI_MODEL,

    "messages" => $messages,

    "temperature" => AI_TEMPERATURE,

    "max_tokens" => AI_MAX_TOKENS

];

$ch = curl_init(OPENROUTER_URL);

curl_setopt_array($ch, [

    CURLOPT_RETURNTRANSFER => true,

    CURLOPT_POST => true,

    CURLOPT_HTTPHEADER => [

        "Authorization: Bearer " . OPENROUTER_API_KEY,

        "Content-Type: application/json",

        "HTTP-Referer: " . SITE_REFERER,

        "X-Title: " . SITE_NAME

    ],

    CURLOPT_POSTFIELDS => json_encode(

        $request,

        JSON_UNESCAPED_UNICODE |
        JSON_UNESCAPED_SLASHES

    ),

    CURLOPT_TIMEOUT => AI_TIMEOUT,

    CURLOPT_CONNECTTIMEOUT => 10

]);

$response = curl_exec($ch);

/*==========================================================
                CURL ERROR
==========================================================*/

if (curl_errno($ch)) {

    $error = curl_error($ch);

    curl_close($ch);

    respond(

        "⚠ Unable to connect to the AI server.\n\n" .

        $error

    );

}

$httpCode = curl_getinfo(

    $ch,

    CURLINFO_HTTP_CODE

);

curl_close($ch);

/*==========================================================
                EMPTY RESPONSE
==========================================================*/

if (

    $response === false ||

    trim($response) === ""

) {

    respond(

        "The AI server returned an empty response."

    );

}

/*==========================================================
                INVALID HTTP CODE
==========================================================*/

if (

    $httpCode < 200 ||

    $httpCode >= 300

) {

    respond(

        "AI Server Error (HTTP " .

        $httpCode .

        ")."

    );

}

/*==========================================================
                PARSE RESPONSE
==========================================================*/

$data = json_decode(

    $response,

    true

);

if (

    json_last_error() !== JSON_ERROR_NONE

) {

    respond(

        "Invalid JSON received from AI."

    );

}

/*==========================================================
                API ERROR
==========================================================*/

if (

    isset($data["error"])

) {

    respond(

        "⚠ " .

        (

            $data["error"]["message"]

            ??

            "Unknown AI Error."

        )

    );

}

/*==========================================================
                EXTRACT REPLY
==========================================================*/

$reply = trim(

    $data["choices"][0]["message"]["content"]

    ??

    ""

);

if ($reply === "") {

    $reply =

        "Sorry, I couldn't generate a response.";

}

/*==========================================================
                CLEAN RESPONSE
==========================================================*/

$reply = preg_replace(

    "/\n{3,}/",

    "\n\n",

    $reply

);

$reply = trim($reply);

/*==========================================================
                SAVE HISTORY
==========================================================*/

$_SESSION["chat_history"][] = [

    "role" => "user",

    "content" => $message

];

$_SESSION["chat_history"][] = [

    "role" => "assistant",

    "content" => $reply

];

if (

    count($_SESSION["chat_history"]) >

    MAX_HISTORY

) {

    $_SESSION["chat_history"] = array_slice(

        $_SESSION["chat_history"],

        -MAX_HISTORY

    );

}

/*==========================================================
                RETURN RESPONSE
==========================================================*/

respond($reply);/*==========================================================
                    END OF FILE
==========================================================*/

exit;