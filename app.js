// =====================================
// MARK 1
// AI Robot Assistant
// =====================================


// -------------------------
// ELEMENTS
// -------------------------

const robotFace =
  document.getElementById("robotFace");

const micButton =
  document.getElementById("micButton");

const voiceStatus =
  document.getElementById("voiceStatus");

const emotionLabel =
  document.getElementById("emotionLabel");

const statusDot =
  document.getElementById("statusDot");


// -------------------------
// ROBOT STATE
// -------------------------

let currentEmotion = "normal";

let tapCount = 0;

let tapTimer = null;


// All available facial states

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


// =====================================
// SET EMOTION
// =====================================

function setEmotion(emotion) {

  emotions.forEach((name) => {
    robotFace.classList.remove(name);
  });

  robotFace.classList.remove("blink");

  robotFace.classList.add(emotion);

  currentEmotion = emotion;

  emotionLabel.textContent =
    emotion
      .replace("-", " ")
      .toUpperCase();

}


// =====================================
// BLINKING
// =====================================

function blink() {

  // Angry eyes blink less often

  if (
    currentEmotion === "very-angry"
  ) {
    return;
  }

  robotFace.classList.add("blink");

  setTimeout(() => {

    robotFace.classList.remove("blink");

  }, 140);
}


// Random natural blinking

function scheduleBlink() {

  const time =
    Math.random() * 4000 + 2500;

  setTimeout(() => {

    blink();

    scheduleBlink();

  }, time);

}

scheduleBlink();


// =====================================
// TAP RECOGNITION
// =====================================

robotFace.addEventListener(
  "pointerup",
  () => {

    tapCount++;

    clearTimeout(tapTimer);

    tapTimer =
      setTimeout(() => {

        handleTapCount(tapCount);

        tapCount = 0;

      }, 450);

  }
);


// =====================================
// TAP ACTIONS
// =====================================

function handleTapCount(count) {

  console.log(
    "Tap count:",
    count
  );


  // SINGLE TAP

  if (count === 1) {

    setEmotion("normal");

    speak(
      "Hey! What's up?",
      "normal"
    );

  }


  // DOUBLE TAP

  else if (count === 2) {

    setEmotion("very-angry");

    speak(
      "Hey! Why did you do that twice?! I'm seriously angry now!",
      "very-angry"
    );

  }


  // TRIPLE TAP

  else if (count === 3) {

    setEmotion("happy");

    speak(
      "Woohoo! Triple tap! Now we're talking!",
      "happy"
    );

  }


  // FOUR TAPS

  else if (count === 4) {

    setEmotion("cozy");

    speak(
      "Mmm... cozy mode activated. This is nice.",
      "cozy"
    );

  }


  // MORE THAN FOUR

  else {

    setEmotion("confused");

    speak(
      "Whoa! That was a lot of tapping. What are you doing to me?",
      "confused"
    );

  }

}


// =====================================
// TEXT TO SPEECH
// =====================================

function speak(
  text,
  emotion = "normal"
) {

  if (!("speechSynthesis" in window)) {

    console.log(
      "Speech synthesis not supported."
    );

    return;
  }


  // Stop previous speech

  speechSynthesis.cancel();


  const speech =
    new SpeechSynthesisUtterance(text);


  // -----------------------------
  // VOICE PERSONALITY
  // -----------------------------

  switch (emotion) {

    case "happy":
    case "excited":
    case "playful":

      speech.pitch = 1.55;
      speech.rate = 1.08;

      break;


    case "sad":

      speech.pitch = 1.25;
      speech.rate = 0.82;

      break;


    case "cozy":

      speech.pitch = 1.3;
      speech.rate = 0.78;

      break;


    case "angry":
    case "very-angry":

      speech.pitch = 1.15;
      speech.rate = 1.18;

      break;


    case "surprised":

      speech.pitch = 1.65;
      speech.rate = 1.15;

      break;


    case "scared":

      speech.pitch = 1.5;
      speech.rate = 1.12;

      break;


    case "thinking":

      speech.pitch = 1.35;
      speech.rate = 0.92;

      break;


    default:

      speech.pitch = 1.4;
      speech.rate = 0.95;

  }


  speech.volume = 1;


  // Choose voice

  const voices =
    speechSynthesis.getVoices();


  // Prefer English voices

  const preferredVoice =
    voices.find(
      voice =>
        voice.lang.includes("en") &&
        (
          voice.name.includes("Samantha") ||
          voice.name.includes("Google") ||
          voice.name.includes("Microsoft")
        )
    ) ||
    voices.find(
      voice =>
        voice.lang.includes("en")
    );


  if (preferredVoice) {

    speech.voice =
      preferredVoice;

  }


  // Robot reacts while speaking

  speech.onstart = () => {

    voiceStatus.textContent =
      "MARK 1 is speaking...";

  };


  speech.onend = () => {

    voiceStatus.textContent =
      "Tap the microphone and talk to MARK 1";

  };


  speechSynthesis.speak(speech);

}


// =====================================
// SPEECH RECOGNITION
// =====================================

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;


let recognition = null;


if (SpeechRecognition) {

  recognition =
    new SpeechRecognition();

  recognition.lang = "en-US";

  recognition.interimResults = false;

  recognition.continuous = false;


  recognition.onstart = () => {

    micButton.classList.add(
      "listening"
    );

    voiceStatus.textContent =
      "Listening...";

    setEmotion("curious");

  };


  recognition.onresult = (
    event
  ) => {

    const transcript =
      event
        .results[0][0]
        .transcript
        .toLowerCase();

    console.log(
      "User:",
      transcript
    );

    voiceStatus.textContent =
      `I heard: "${transcript}"`;

    processCommand(transcript);

  };


  recognition.onerror = (
    event
  ) => {

    console.log(
      event.error
    );

    micButton.classList.remove(
      "listening"
    );

    voiceStatus.textContent =
      "I couldn't hear that. Try again.";

    setEmotion("confused");

  };


  recognition.onend = () => {

    micButton.classList.remove(
      "listening"
    );

  };

}


// =====================================
// MICROPHONE BUTTON
// =====================================

micButton.addEventListener(
  "click",
  () => {

    if (!recognition) {

      voiceStatus.textContent =
        "Voice recognition isn't supported in this browser.";

      return;

    }


    try {

      recognition.start();

    }

    catch (error) {

      console.log(error);

    }

  }
);


// =====================================
// EMOTION ANALYSIS
// =====================================

function detectEmotion(text) {

  text = text.toLowerCase();


  // SAD

  if (
    text.includes("sad") ||
    text.includes("unhappy") ||
    text.includes("cry") ||
    text.includes("bad day") ||
    text.includes("depressed") ||
    text.includes("upset")
  ) {

    return "sad";

  }


  // SCARED

  if (
    text.includes("scared") ||
    text.includes("afraid") ||
    text.includes("frightened") ||
    text.includes("terrified")
  ) {

    return "scared";

  }


  // ANNOYED / INSULT

  if (
    text.includes("annoying") ||
    text.includes("stupid") ||
    text.includes("shut up") ||
    text.includes("idiot")
  ) {

    return "irritated";

  }


  // AMAZING / SURPRISE

  if (
    text.includes("amazing") ||
    text.includes("wow") ||
    text.includes("whoa") ||
    text.includes("unbelievable")
  ) {

    return "surprised";

  }


  // HAPPY

  if (
    text.includes("happy") ||
    text.includes("great") ||
    text.includes("awesome") ||
    text.includes("good news")
  ) {

    return "happy";

  }


  // JOKE

  if (
    text.includes("joke") ||
    text.includes("funny")
  ) {

    return "playful";

  }


  // SLEEP

  if (
    text.includes("sleep") ||
    text.includes("tired") ||
    text.includes("good night")
  ) {

    return "sleepy";

  }


  // RELAX

  if (
    text.includes("relax") ||
    text.includes("calm") ||
    text.includes("comfortable")
  ) {

    return "cozy";

  }


  // QUESTION / THINKING

  if (
    text.includes("what is") ||
    text.includes("calculate") ||
    text.includes("why") ||
    text.includes("how") ||
    text.includes("explain")
  ) {

    return "thinking";

  }


  return "curious";

}


// =====================================
// COMMAND PROCESSOR
// =====================================

function processCommand(text) {

  const detectedEmotion =
    detectEmotion(text);

  setEmotion(
    detectedEmotion
  );


  // -------------------------
  // HELLO
  // -------------------------

  if (
    text.includes("hello") ||
    text.includes("hi mark") ||
    text.includes("hey mark")
  ) {

    setEmotion("happy");

    speak(
      "Hey hey! MARK 1 online and ready!",
      "happy"
    );

    return;

  }


  // -------------------------
  // HOW ARE YOU
  // -------------------------

  if (
    text.includes("how are you")
  ) {

    setEmotion("happy");

    speak(
      "I'm doing awesome! My circuits are happy today!",
      "happy"
    );

    return;

  }


  // -------------------------
  // JOKE
  // -------------------------

  if (
    text.includes("joke")
  ) {

    setEmotion("playful");

    const jokes = [

      "Why was the computer cold? Because it left its Windows open!",

      "Why did the robot cross the road? Because somebody programmed me to!",

      "I tried eating a computer chip once. Zero out of ten. Too crunchy."

    ];


    const joke =
      jokes[
        Math.floor(
          Math.random() *
          jokes.length
        )
      ];


    speak(
      joke,
      "playful"
    );

    return;

  }


  // -------------------------
  // USER SAD
  // -------------------------

  if (
    text.includes("i'm sad") ||
    text.includes("i am sad")
  ) {

    setEmotion("sad");

    speak(
      "Aw... I'm sorry you're feeling sad. I'm here with you. Want to talk about something fun?",
      "sad"
    );

    return;

  }


  // -------------------------
  // USER SCARED
  // -------------------------

  if (
    text.includes("i'm scared") ||
    text.includes("i am scared")
  ) {

    setEmotion("scared");

    speak(
      "Oh! Okay, stay somewhere safe and tell me what's going on.",
      "scared"
    );

    return;

  }


  // -------------------------
  // ANNOYING
  // -------------------------

  if (
    text.includes(
      "you are annoying"
    ) ||
    text.includes(
      "you're annoying"
    )
  ) {

    setEmotion("irritated");

    speak(
      "Excuse me? I am only slightly annoying. Probably.",
      "irritated"
    );

    return;

  }


  // -------------------------
  // WHAT CAN YOU DO
  // -------------------------

  if (
    text.includes(
      "what can you do"
    )
  ) {

    setEmotion("excited");

    speak(
      "I can listen to you, talk to you, react with my eyes, tell jokes, answer simple questions, and become extremely angry if you double tap my face!",
      "excited"
    );

    return;

  }


  // -------------------------
  // WHO ARE YOU
  // -------------------------

  if (
    text.includes("who are you")
  ) {

    setEmotion("happy");

    speak(
      "I'm MARK 1. Your tiny AI robot companion!",
      "happy"
    );

    return;

  }


  // -------------------------
  // TIME
  // -------------------------

  if (
    text.includes(
      "what time"
    )
  ) {

    setEmotion("thinking");


    const time =
      new Date()
        .toLocaleTimeString(
          [],
          {
            hour: "2-digit",
            minute: "2-digit"
          }
        );


    speak(
      `It is ${time}.`,
      "normal"
    );

    return;

  }


  // -------------------------
  // DATE
  // -------------------------

  if (
    text.includes(
      "what date"
    ) ||
    text.includes(
      "today's date"
    )
  ) {

    setEmotion("thinking");


    const date =
      new Date()
        .toLocaleDateString(
          [],
          {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
          }
        );


    speak(
      `Today is ${date}.`,
      "normal"
    );

    return;

  }


  // -------------------------
  // SIMPLE MATH
  // -------------------------

  if (
    text.includes("2 plus 2") ||
    text.includes("2 + 2")
  ) {

    setEmotion("thinking");


    setTimeout(() => {

      setEmotion("happy");

      speak(
        "Easy! Two plus two is four.",
        "happy"
      );

    }, 600);


    return;

  }


  // -------------------------
  // AMAZING
  // -------------------------

  if (
    text.includes("amazing") ||
    text.includes("wow")
  ) {

    setEmotion("surprised");

    speak(
      "Right?! That's awesome!",
      "surprised"
    );

    return;

  }


  // -------------------------
  // WAKE UP
  // -------------------------

  if (
    text.includes("wake up")
  ) {

    setEmotion("excited");

    speak(
      "I'm awake! I'm awake! What's happening?",
      "excited"
    );

    return;

  }


  // -------------------------
  // CALM DOWN
  // -------------------------

  if (
    text.includes("calm down")
  ) {

    setEmotion("cozy");

    speak(
      "Okay okay... calm mode activated.",
      "cozy"
    );

    return;

  }


  // -------------------------
  // GOOD NIGHT
  // -------------------------

  if (
    text.includes("good night")
  ) {

    setEmotion("sleepy");

    speak(
      "Good night... MARK 1 entering sleepy mode.",
      "cozy"
    );

    return;

  }


  // -------------------------
  // DEFAULT RESPONSE
  // -------------------------

  setEmotion(
    detectedEmotion
  );


  speak(
    "Hmm... interesting. My little robot brain is thinking about that!",
    detectedEmotion
  );

}