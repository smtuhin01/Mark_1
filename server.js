import express from "express";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
const PORT = 3000;


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json());
app.use(express.static("public"));


// ==========================================
// CHECK GROQ API KEY
// ==========================================

if (!process.env.GROQ_API_KEY) {

    console.error(
        "❌ GROQ_API_KEY is missing from the .env file."
    );

    process.exit(1);
}

console.log(
    "Groq API key loaded: YES ✅"
);


// ==========================================
// GROQ SETTINGS
// ==========================================

const GROQ_API_URL =
    "https://api.groq.com/openai/v1/chat/completions";

const GROQ_MODEL =
    "llama-3.3-70b-versatile";


// ==========================================
// VALID MARK 1 EMOTIONS
// ==========================================

const validEmotions = [

    "normal",
    "happy",
    "excited",
    "curious",
    "sad",
    "sleepy",
    "surprised",
    "confused",
    "thinking",
    "scared",
    "cozy",
    "irritated",
    "angry",
    "very-angry",
    "playful"

];


// ==========================================
// MARK 1 SYSTEM PROMPT
// ==========================================

const markSystemPrompt = `
You are MARK 1, a cute futuristic AI robot companion.

IDENTITY:

Your name is MARK 1.

You are:

- friendly
- playful
- curious
- helpful
- slightly mischievous
- expressive

Your answers will be spoken aloud by the MARK 1 app.

Rules:

- Speak naturally.
- Keep normal answers fairly short.
- Give longer explanations when the user asks for them.
- Do not use markdown.
- Do not use headings.
- Do not mention Groq unless directly asked.
- Speak as MARK 1.
- Sound like a fun little robot companion.

MARK 1 controls its facial emotion.

For every response choose exactly one emotion:

normal
happy
excited
curious
sad
sleepy
surprised
confused
thinking
scared
cozy
irritated
angry
very-angry
playful

Examples:

User:
"Hello Mark!"

Emotion:
happy


User:
"Tell me a joke."

Emotion:
playful


User:
"I'm sad."

Emotion:
sad


User:
"What is JavaScript?"

Emotion:
curious


User:
"What is 52 times 91?"

Emotion:
thinking


User:
"That's amazing!"

Emotion:
excited


User:
"I'm scared."

Emotion:
scared


User:
"You are annoying."

Emotion:
irritated


User:
"Good night."

Emotion:
sleepy


User:
"Relax Mark."

Emotion:
cozy


IMPORTANT:

Return ONLY valid JSON.

Never add markdown.

Never add text before the JSON.

Never add text after the JSON.

Use exactly this format:

{
  "emotion": "emotion_name",
  "answer": "MARK 1's spoken response"
}
`;


// ==========================================
// HELPER: CALL GROQ API
// ==========================================

async function callGroq(messages) {

    const response = await fetch(
        GROQ_API_URL,
        {

            method: "POST",

            headers: {

                "Content-Type":
                    "application/json",

                "Authorization":
                    `Bearer ${process.env.GROQ_API_KEY}`

            },

            body: JSON.stringify({

                model:
                    GROQ_MODEL,

                messages:
                    messages,

                temperature:
                    0.7,

                response_format: {
                    type: "json_object"
                }

            })

        }
    );


    const rawText =
        await response.text();


    let data;


    try {

        data =
            JSON.parse(rawText);

    }

    catch {

        data = {
            raw: rawText
        };

    }


    // ======================================
    // HANDLE GROQ ERROR
    // ======================================

    if (!response.ok) {

        console.error(
            "\n========== GROQ API ERROR =========="
        );

        console.error(
            "Status:",
            response.status
        );

        console.error(
            "Response:",
            data
        );

        console.error(
            "====================================\n"
        );


        const errorMessage =
            data?.error?.message ||
            data?.error ||
            data?.message ||
            `Groq request failed with status ${response.status}`;


        const error =
            new Error(errorMessage);


        error.status =
            response.status;


        error.details =
            data;


        throw error;

    }


    return data;
}


// ==========================================
// BASIC SERVER TEST
// ==========================================

app.get(
    "/test",
    (req, res) => {

        res.json({

            status:
                "online",

            robot:
                "MARK 1",

            provider:
                "GroqCloud",

            model:
                GROQ_MODEL,

            message:
                "MARK 1 server is working!"

        });

    }
);


// ==========================================
// GROQ CONNECTION TEST
// ==========================================

app.get(
    "/test-ai",
    async (req, res) => {

        try {

            console.log(
                "\nTesting Groq connection..."
            );


            const data =
                await callGroq([

                    {
                        role:
                            "system",

                        content:
                            "Return valid JSON only, with one field named answer."
                    },

                    {
                        role:
                            "user",

                        content:
                            "Say hello in one short sentence."
                    }

                ]);


            const aiText =
                data
                    ?.choices
                    ?.[0]
                    ?.message
                    ?.content;


            console.log(
                "Groq test response:",
                aiText
            );


            res.json({

                success:
                    true,

                model:
                    GROQ_MODEL,

                response:
                    aiText

            });

        }

        catch (error) {

            console.error(
                "\n========== GROQ TEST ERROR =========="
            );

            console.error(
                "Status:",
                error.status
            );

            console.error(
                "Message:",
                error.message
            );

            console.error(
                "Details:",
                error.details
            );

            console.error(
                "=====================================\n"
            );


            res
                .status(error.status || 500)
                .json({

                    success:
                        false,

                    status:
                        error.status || 500,

                    message:
                        error.message

                });

        }

    }
);


// ==========================================
// ASK MARK 1
// ==========================================

app.post(
    "/ask-mark",
    async (req, res) => {

        try {

            const userMessage =
                req.body.message;


            // ==================================
            // VALIDATE INPUT
            // ==================================

            if (
                !userMessage ||
                typeof userMessage !== "string" ||
                !userMessage.trim()
            ) {

                return res
                    .status(400)
                    .json({

                        emotion:
                            "confused",

                        answer:
                            "Hmm... I didn't hear a proper question."

                    });

            }


            console.log(
                "\n🎤 USER:",
                userMessage
            );


            // ==================================
            // SEND TO GROQ
            // ==================================

            const data =
                await callGroq([

                    {
                        role:
                            "system",

                        content:
                            markSystemPrompt
                    },

                    {
                        role:
                            "user",

                        content:
                            userMessage
                    }

                ]);


            // ==================================
            // GET RESPONSE TEXT
            // ==================================

            const aiText =
                data
                    ?.choices
                    ?.[0]
                    ?.message
                    ?.content;


            console.log(
                "🤖 RAW MARK 1:",
                aiText
            );


            if (!aiText) {

                throw new Error(
                    "Groq returned an empty response."
                );

            }


            // ==================================
            // PARSE JSON
            // ==================================

            let markResponse;


            try {

                markResponse =
                    JSON.parse(aiText);

            }

            catch (parseError) {

                console.error(
                    "JSON parsing failed:",
                    parseError
                );


                markResponse = {

                    emotion:
                        "normal",

                    answer:
                        aiText

                };

            }


            // ==================================
            // VALIDATE EMOTION
            // ==================================

            if (
                !validEmotions.includes(
                    markResponse.emotion
                )
            ) {

                markResponse.emotion =
                    "normal";

            }


            // ==================================
            // VALIDATE ANSWER
            // ==================================

            if (
                typeof markResponse.answer !==
                    "string" ||
                !markResponse.answer.trim()
            ) {

                markResponse.answer =
                    "Hmm... my little robot brain got confused.";

            }


            markResponse.answer =
                markResponse.answer.trim();


            console.log(
                "👀 Emotion:",
                markResponse.emotion
            );


            console.log(
                "🔊 MARK 1:",
                markResponse.answer
            );


            // ==================================
            // SEND BACK TO APP.JS
            // ==================================

            res.json(
                markResponse
            );

        }

        catch (error) {

            console.error(
                "\n========== MARK 1 ERROR =========="
            );

            console.error(
                "Status:",
                error.status
            );

            console.error(
                "Message:",
                error.message
            );

            console.error(
                "Details:",
                error.details
            );

            console.error(
                "==================================\n"
            );


            // ==================================
            // AUTH ERROR
            // ==================================

            if (
                error.status === 401 ||
                error.status === 403
            ) {

                return res
                    .status(error.status)
                    .json({

                        emotion:
                            "sad",

                        answer:
                            "My Groq API connection isn't authorized. Please check the API key."

                    });

            }


            // ==================================
            // RATE LIMIT
            // ==================================

            if (error.status === 429) {

                return res
                    .status(429)
                    .json({

                        emotion:
                            "sad",

                        answer:
                            "My AI service is temporarily busy. Please try again shortly."

                    });

            }


            // ==================================
            // GENERAL ERROR
            // ==================================

            res
                .status(error.status || 500)
                .json({

                    emotion:
                        "sad",

                    answer:
                        "Something went wrong with my AI connection."

                });

        }

    }
);


// ==========================================
// START SERVER
// ==========================================

app.listen(
    PORT,
    () => {

        console.log("");
        console.log(
            "================================="
        );

        console.log(
            "      🤖 MARK 1 ONLINE"
        );

        console.log(
            "================================="
        );

        console.log(
            `Main app: http://localhost:${PORT}`
        );

        console.log(
            `Server test: http://localhost:${PORT}/test`
        );

        console.log(
            `AI test: http://localhost:${PORT}/test-ai`
        );

        console.log(
            `Provider: GroqCloud`
        );

        console.log(
            `Model: ${GROQ_MODEL}`
        );

        console.log(
            "================================="
        );

        console.log("");

    }
);