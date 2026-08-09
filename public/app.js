// ==========================================
// MARK 1 - AI ROBOT ASSISTANT
// app.js
// ==========================================


// ==========================================
// HTML ELEMENTS
// ==========================================

const robotFace = document.getElementById("robotFace");

const micButton = document.getElementById("micButton");

const voiceStatus = document.getElementById("voiceStatus");

const emotionLabel = document.getElementById("emotionLabel");

const statusDot = document.getElementById("statusDot");


// ==========================================
// ROBOT STATE
// ==========================================

let currentEmotion = "normal";

let tapCount = 0;

let tapTimer = null;

let isListening = false;

let isThinking = false;


// ==========================================
// AVAILABLE EMOTIONS
// ==========================================

const emotions = [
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
// SET ROBOT EMOTION
// ==========================================

function setEmotion(emotion) {

    // Safety check
    if (!emotions.includes(emotion)) {
        emotion = "normal";
    }


    // Remove all previous emotions
    emotions.forEach((name) => {
        robotFace.classList.remove(name);
    });


    // Remove blink animation if currently active
    robotFace.classList.remove("blink");


    // Add new emotion
    robotFace.classList.add(emotion);


    // Save current emotion
    currentEmotion = emotion;


    // Update emotion label
    emotionLabel.textContent = emotion
        .replaceAll("-", " ")
        .toUpperCase();


    console.log("MARK 1 emotion:", emotion);
}


// ==========================================
// RANDOM BLINKING
// ==========================================

function blink() {

    // Don't blink while extremely angry
    if (currentEmotion === "very-angry") {
        return;
    }


    robotFace.classList.add("blink");


    setTimeout(() => {

        robotFace.classList.remove("blink");

    }, 140);
}


// ==========================================
// SCHEDULE NATURAL BLINKING
// ==========================================

function scheduleBlink() {

    const randomTime =
        Math.random() * 4000 + 2500;


    setTimeout(() => {

        blink();

        scheduleBlink();

    }, randomTime);
}


scheduleBlink();


// ==========================================
// TAP RECOGNITION
// ==========================================

robotFace.addEventListener("pointerup", () => {

    tapCount++;


    // Cancel old timer
    clearTimeout(tapTimer);


    // Wait briefly to determine
    // how many taps happened
    tapTimer = setTimeout(() => {

        handleTapCount(tapCount);

        tapCount = 0;

    }, 450);

});


// ==========================================
// HANDLE TAP MODES
// ==========================================

function handleTapCount(count) {

    console.log("MARK 1 tap count:", count);


    // --------------------------------------
    // 1 TAP - NORMAL
    // --------------------------------------

    if (count === 1) {

        setEmotion("normal");

        speak(
            "Hey! What's up?",
            "normal"
        );

        return;
    }


    // --------------------------------------
    // 2 TAPS - VERY ANGRY
    // --------------------------------------

    if (count === 2) {

        setEmotion("very-angry");

        speak(
            "Hey! Why did you tap me twice?! Now I'm really angry!",
            "very-angry"
        );

        return;
    }


    // --------------------------------------
    // 3 TAPS - HAPPY
    // --------------------------------------

    if (count === 3) {

        setEmotion("happy");

        speak(
            "Woohoo! Happy mode activated!",
            "happy"
        );

        return;
    }


    // --------------------------------------
    // 4 TAPS - COZY
    // --------------------------------------

    if (count === 4) {

        setEmotion("cozy");

        speak(
            "Aww... cozy mode activated. This feels nice.",
            "cozy"
        );

        return;
    }


    // --------------------------------------
    // MORE THAN 4 TAPS
    // --------------------------------------

    setEmotion("confused");

    speak(
        "Whoa! That's a lot of tapping. What are you doing to me?",
        "confused"
    );
}


// ==========================================
// TEXT TO SPEECH
// ==========================================

function speak(text, emotion = "normal") {

    if (!("speechSynthesis" in window)) {

        console.error(
            "Speech synthesis is not supported."
        );

        voiceStatus.textContent =
            "Speech output isn't supported in this browser.";

        return;
    }


    // Stop anything MARK 1 is already saying
    window.speechSynthesis.cancel();


    const speech =
        new SpeechSynthesisUtterance(text);


    // ======================================
    // EMOTIONAL VOICE SETTINGS
    // ======================================

    switch (emotion) {


        // HAPPY
        case "happy":

            speech.pitch = 1.55;
            speech.rate = 1.05;

            break;


        // EXCITED
        case "excited":

            speech.pitch = 1.65;
            speech.rate = 1.12;

            break;


        // PLAYFUL
        case "playful":

            speech.pitch = 1.6;
            speech.rate = 1.08;

            break;


        // SAD
        case "sad":

            speech.pitch = 1.2;
            speech.rate = 0.82;

            break;


        // COZY
        case "cozy":

            speech.pitch = 1.25;
            speech.rate = 0.78;

            break;


        // SLEEPY
        case "sleepy":

            speech.pitch = 1.15;
            speech.rate = 0.7;

            break;


        // ANGRY
        case "angry":

            speech.pitch = 1.1;
            speech.rate = 1.14;

            break;


        // VERY ANGRY
        case "very-angry":

            speech.pitch = 0.95;
            speech.rate = 1.22;

            break;


        // IRRITATED
        case "irritated":

            speech.pitch = 1.15;
            speech.rate = 1.08;

            break;


        // SURPRISED
        case "surprised":

            speech.pitch = 1.7;
            speech.rate = 1.16;

            break;


        // SCARED
        case "scared":

            speech.pitch = 1.55;
            speech.rate = 1.12;

            break;


        // THINKING
        case "thinking":

            speech.pitch = 1.3;
            speech.rate = 0.9;

            break;


        // CURIOUS
        case "curious":

            speech.pitch = 1.45;
            speech.rate = 0.95;

            break;


        // CONFUSED
        case "confused":

            speech.pitch = 1.35;
            speech.rate = 0.9;

            break;


        // NORMAL
        default:

            speech.pitch = 1.4;
            speech.rate = 0.95;

            break;
    }


    speech.volume = 1;


    // ======================================
    // CHOOSE A VOICE
    // ======================================

    const voices =
        window.speechSynthesis.getVoices();


    const preferredVoice =
        voices.find((voice) =>

            voice.lang.startsWith("en") &&

            (
                voice.name.includes("Samantha") ||
                voice.name.includes("Google") ||
                voice.name.includes("Microsoft")
            )

        ) ||

        voices.find((voice) =>
            voice.lang.startsWith("en")
        );


    if (preferredVoice) {

        speech.voice = preferredVoice;
    }


    // ======================================
    // WHEN SPEAKING STARTS
    // ======================================

    speech.onstart = () => {

        voiceStatus.textContent =
            "MARK 1 is speaking...";


        statusDot.style.opacity = "1";
    };


    // ======================================
    // WHEN SPEAKING ENDS
    // ======================================

    speech.onend = () => {

        voiceStatus.textContent =
            "Tap the microphone and talk to MARK 1";


        statusDot.style.opacity = "0.7";
    };


    // ======================================
    // SPEECH ERROR
    // ======================================

    speech.onerror = (event) => {

        console.error(
            "Speech error:",
            event
        );


        voiceStatus.textContent =
            "I had trouble speaking.";
    };


    // Speak
    window.speechSynthesis.speak(speech);
}


// ==========================================
// SPEECH RECOGNITION
// ==========================================

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;


let recognition = null;


// ==========================================
// CREATE SPEECH RECOGNITION
// ==========================================

if (SpeechRecognition) {

    recognition =
        new SpeechRecognition();


    recognition.lang = "en-US";

    recognition.interimResults = false;

    recognition.continuous = false;

    recognition.maxAlternatives = 1;


    // ======================================
    // LISTENING STARTED
    // ======================================

    recognition.onstart = () => {

        isListening = true;


        micButton.classList.add(
            "listening"
        );


        voiceStatus.textContent =
            "MARK 1 is listening...";


        setEmotion("curious");


        console.log(
            "MARK 1 started listening."
        );
    };


    // ======================================
    // USER SPEECH RECEIVED
    // ======================================

    recognition.onresult = async (event) => {

        const transcript =
            event.results[0][0]
                .transcript
                .trim();


        console.log(
            "User said:",
            transcript
        );


        voiceStatus.textContent =
            `You said: "${transcript}"`;


        // Send question to AI
        await processCommand(transcript);
    };


    // ======================================
    // SPEECH RECOGNITION ERROR
    // ======================================

    recognition.onerror = (event) => {

        console.error(
            "Speech recognition error:",
            event.error
        );


        isListening = false;


        micButton.classList.remove(
            "listening"
        );


        if (event.error === "not-allowed") {

            voiceStatus.textContent =
                "Please allow microphone permission.";

            setEmotion("sad");

            return;
        }


        if (event.error === "no-speech") {

            voiceStatus.textContent =
                "I didn't hear anything. Try again.";

            setEmotion("confused");

            return;
        }


        voiceStatus.textContent =
            "I couldn't hear that. Try again.";


        setEmotion("confused");
    };


    // ======================================
    // LISTENING ENDED
    // ======================================

    recognition.onend = () => {

        isListening = false;


        micButton.classList.remove(
            "listening"
        );


        console.log(
            "MARK 1 stopped listening."
        );
    };
}


// ==========================================
// MICROPHONE BUTTON
// ==========================================

micButton.addEventListener(
    "click",
    () => {


        // Browser doesn't support it
        if (!recognition) {

            setEmotion("sad");


            voiceStatus.textContent =
                "Voice recognition isn't supported in this browser.";


            speak(
                "Sorry! This browser doesn't support my microphone system.",
                "sad"
            );


            return;
        }


        // Don't start another request while thinking
        if (isThinking) {

            setEmotion("thinking");

            return;
        }


        // Already listening
        if (isListening) {

            recognition.stop();

            return;
        }


        // Stop MARK 1 speaking before listening
        window.speechSynthesis.cancel();


        try {

            recognition.start();

        } catch (error) {

            console.error(
                "Could not start microphone:",
                error
            );

        }

    }
);


// ==========================================
// AI COMMAND PROCESSOR
// ==========================================

async function processCommand(text) {

    if (!text) {
        return;
    }


    try {

        isThinking = true;


        // ----------------------------------
        // THINKING FACE
        // ----------------------------------

        setEmotion("thinking");


        voiceStatus.textContent =
            "MARK 1 is thinking...";


        // ----------------------------------
        // SEND MESSAGE TO BACKEND
        // ----------------------------------

        const response = await fetch(
            "/ask-mark",
            {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify({

                    message: text

                })

            }
        );


        // ----------------------------------
        // SERVER ERROR
        // ----------------------------------

        if (!response.ok) {

            throw new Error(
                `Server error: ${response.status}`
            );
        }


        // ----------------------------------
        // READ AI RESPONSE
        // ----------------------------------

        const data =
            await response.json();


        console.log(
            "MARK 1 AI response:",
            data
        );


        // ----------------------------------
        // VALIDATE RESPONSE
        // ----------------------------------

        let emotion = data.emotion;

        let answer = data.answer;


        if (
            !emotion ||
            !emotions.includes(emotion)
        ) {

            emotion = "normal";
        }


        if (
            !answer ||
            typeof answer !== "string"
        ) {

            answer =
                "Hmm... my little robot brain didn't understand that response.";
        }


        // ----------------------------------
        // CHANGE FACE
        // ----------------------------------

        setEmotion(emotion);


        // ----------------------------------
        // SPEAK ANSWER
        // ----------------------------------

        speak(
            answer,
            emotion
        );


    } catch (error) {

        console.error(
            "MARK 1 AI Error:",
            error
        );


        setEmotion("sad");


        speak(
            "Uh oh. Something went wrong with my AI brain. Please try again.",
            "sad"
        );


    } finally {

        isThinking = false;

    }

}


// ==========================================
// LOAD AVAILABLE VOICES
// ==========================================

if ("speechSynthesis" in window) {

    window.speechSynthesis.onvoiceschanged =
        () => {

            const voices =
                window.speechSynthesis
                    .getVoices();


            console.log(
                "Available voices:",
                voices
            );

        };
}


// ==========================================
// PAGE STARTUP
// ==========================================

window.addEventListener(
    "DOMContentLoaded",
    () => {


        // Start normal
        setEmotion("normal");


        voiceStatus.textContent =
            "Tap the microphone and talk to MARK 1";


        console.log(
            "MARK 1 initialized successfully."
        );

    }
);