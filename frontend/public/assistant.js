(function () {


    // userData

    const script = document.currentScript;

    const userId = script?.dataset?.userId

    const clientBase = script?.src ? new URL(script.src).origin : window.location.origin;

    const serverBase =
        script?.dataset?.serverUrl ||
        (clientBase.includes("localhost") || clientBase.includes("127.0.0.1")
            ? "http://localhost:8000"
            : "https://shifraaibackend.onrender.com");

    const theme = "dark"

    let assistantConfig = null


    // load CSS

    const link = document.createElement("link")

    link.rel = "stylesheet"

    link.href = `${clientBase}/assistant.css`

    const cssReady = new Promise((resolve) => {
        link.onload = resolve;
        link.onerror = resolve;
    });

    document.head.appendChild(link)


    // Create PopUp

    const popup = document.createElement("div")

    popup.style.display = "none"

    popup.className = `super-popup theme-${theme}`

    popup.innerHTML = `
    <div class="super-overlay"></div>

    <div class="super-content">

       <button class="super-close" type="button" aria-label="Close assistant">&times;</button>

       <div class="super-top">
            <div class="super-orb-wrap">

                <div class="super-orb-glow"></div>

                <div class="super-orb"></div>

            </div>

            <h2 class="super-title">
                Hello! I'm Super AI
            </h2>

            <p class="super-sub">
                Your smart voice assistant.
                <br />
                Ask anything about your website.
            </p>


            <div class="super-status">
                Tap button to Speak
            </div>

            <div class="super-wave">
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
            </div>

            <!-- User Text -->
            <div class="super-user-text">
            </div>

            <!-- AI Text -->
            <div class="super-ai-text">
            </div>
  
        </div>


        <div class="super-bottom">
            
            <button class="super-mic" type="button" aria-label="Speak">

               <img 
               src="${clientBase}/mic.svg"
               alt="mic"
               class="super-mic-icon"/>
            </button>

            <form class="super-form">
                <input
                  type="text"
                  class="super-input"
                  placeholder="Type or tap mic..."
                />
                <button type="submit" class="super-send">Send</button>
            </form>
        </div>
    </div>
    
    `;

    document.body.appendChild(popup);

    // floating Button

    const button = document.createElement("button")

    button.style.display = "none"

    button.className = `super-btn theme-${theme}`

    button.innerHTML = `
    <img 
    src="${clientBase}/logo.jpg"
    alt="logo"
    />`;
    document.body.appendChild(button)




    // toggle popup

    let open = false
    let isListening = false
    let recognition = null

    const resetIdleUI = () => {
        status.innerText = "Tap button to Speak";
        wave.style.opacity = "0";
    };

    const stopAllAudioAndMic = () => {
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
        if (recognition && isListening) {
            isListening = false;
            try {
                recognition.abort();
            } catch (err) {
                console.log(err);
            }
        }
        resetIdleUI();
    };

    const setPopupOpen = (nextOpen) => {
        open = nextOpen;
        popup.style.display = open ? "flex" : "none";
        if (!open) {
            stopAllAudioAndMic();
        }
    };

    button.onclick = () => {
        setPopupOpen(!open);
    }

    const closeBtn = popup.querySelector(".super-close");
    if (closeBtn) {
        closeBtn.onclick = () => setPopupOpen(false);
    }

    document.addEventListener("click", (e) => {
        if (open && !popup.contains(e.target) && !button.contains(e.target)) {
            setPopupOpen(false);
        }
    });


    // load Assistant

    const loadAssistant = async () => {
        try {
            const res = await fetch(`${serverBase}/api/assistant/config/${userId}`)

            const data = await res.json()

            if (data) {
                assistantConfig = data.user
                applyConfig()
            }

        } catch (error) {
            console.log(
                "Assistant Load Error:",
                error
            );
        } finally {
            await cssReady;
            button.style.display = "flex";
        }
    }


    const applyConfig = () => {
        if (!assistantConfig) return;

        popup.className = `super-popup theme-${assistantConfig.theme}`

        button.className = `super-btn theme-${assistantConfig.theme}`

        const title = popup.querySelector(".super-title")

        title.innerHTML = `Hello! I'm ${assistantConfig.assistantName}`;

        const subTitle = popup.querySelector(".super-sub")
        subTitle.innerHTML = `
    Welcome to
    ${assistantConfig.businessName}.
    <br />
    Ask anything about your website.
  `;


    }

    loadAssistant()


    // Element


    const status =
        popup.querySelector(
            ".super-status"
        );

    const wave =
        popup.querySelector(
            ".super-wave"
        );

    const userText =
        popup.querySelector(
            ".super-user-text"
        );

    const aiText =
        popup.querySelector(
            ".super-ai-text"
        );

    const mic =
        popup.querySelector(
            ".super-mic"
        );

    const form =
        popup.querySelector(
            ".super-form"
        );

    const textInput =
        popup.querySelector(
            ".super-input"
        );



    // text-speech (preload smooth female voices)

    let cachedVoices = [];

    const loadVoices = () => {
        if (!("speechSynthesis" in window)) return;
        cachedVoices = window.speechSynthesis.getVoices();
    };

    loadVoices();
    if ("speechSynthesis" in window && "onvoiceschanged" in window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    const pickFemaleVoice = (text) => {
        const voices = cachedVoices.length ? cachedVoices : window.speechSynthesis.getVoices();
        if (!voices.length) return null;

        const isHindi = /[\u0900-\u097F]/.test(text);
        const femalePattern = /(female|woman|girl|swara|neerja|kalpana|heera|zira|aria|jenny|ava|emma|sonia|libby|samantha|victoria|karen|moira|tessa|fiona|veena|lekha|google हिन्दी|google hindi|google us english|google uk english female)/i;
        const malePattern = /(\bmale\b|hemant|prabhat|madhur|ravi|david|mark|george|ryan|guy|daniel|alex|fred|jorge|thomas|google uk english male)/i;

        const femaleVoices = voices.filter(
            (v) => femalePattern.test(v.name) && !malePattern.test(v.name)
        );
        const pool = femaleVoices.length ? femaleVoices : voices.filter((v) => !malePattern.test(v.name));
        const candidates = pool.length ? pool : voices;

        const scoreVoice = (v) => {
            let score = 0;
            const name = v.name.toLowerCase();
            const lang = (v.lang || "").toLowerCase();

            // Prefer smooth neural / Google voices over robotic desktop voices
            if (name.includes("natural") || name.includes("online")) score += 50;
            if (name.includes("google")) score += 40;
            if (femalePattern.test(v.name)) score += 30;

            if (isHindi) {
                if (lang.startsWith("hi")) score += 60;
                if (name.includes("swara")) score += 25;
            } else {
                if (lang === "en-in") score += 55;
                else if (lang.startsWith("en")) score += 45;
                if (name.includes("neerja") || name.includes("aria") || name.includes("jenny")) score += 20;
            }

            return score;
        };

        return [...candidates].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
    };

    const speak = (text) => {
        window.speechSynthesis.cancel();

        const cleanText = String(text || "").replace(/[*_`#]/g, "").trim();

        // Show AI response
        aiText.innerText =
            cleanText;

        status.innerText =
            "AI Speaking...";

        const speech = new SpeechSynthesisUtterance(cleanText)

        const selectedVoice = pickFemaleVoice(cleanText);
        if (selectedVoice) {
            speech.voice = selectedVoice;
            speech.lang = selectedVoice.lang;
        } else {
            speech.lang = /[\u0900-\u097F]/.test(cleanText) ? "hi-IN" : "en-IN";
        }

        speech.rate = 1.05;

        speech.pitch = 1.05;

        speech.volume = 1;

        const resetUI = () => {
            status.innerText =
                "Tap button to Speak";

            wave.style.opacity =
                "0";
        };

        // Voice end / error
        speech.onend = resetUI;
        speech.onerror = resetUI;

        // Start speaking
        window.speechSynthesis.speak(
            speech
        );
    }


    const askAssistant = async (text) => {
        const cleanQuery = String(text || "").trim();
        if (!cleanQuery) return;

        userText.innerText = "You: " + cleanQuery;
        aiText.innerText = "";

        try {
            status.innerText = "Thinking...";

            const res = await fetch(`${serverBase}/api/assistant/ask`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    message: cleanQuery,
                    userId,
                    currentPath: window.location.pathname,
                }),
            });

            const data = await res.json();
            console.log(data);

            if (data.success) {
                if (data.action === "navigate") {
                    speak(data.response);

                    setTimeout(() => {
                        window.location.href = data.path;
                    }, 1500);
                } else {
                    speak(data.aiResponse || data.response);
                }
            } else {
                speak(data.message || "Response Error please Check your plan");
            }
        } catch (error) {
            console.log(error);
            speak("AI Server Error");
        }
    };

    if (form && textInput) {
        form.onsubmit = (e) => {
            e.preventDefault();
            const val = textInput.value.trim();
            if (!val) return;
            textInput.value = "";
            askAssistant(val);
        };
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition


    if(SpeechRecognition){

        recognition = new SpeechRecognition();

        recognition.lang =
      "en-IN";

    recognition.continuous =
      false;

    recognition.interimResults =
      false;


      mic.onclick=()=>{
        if (isListening || ("speechSynthesis" in window && window.speechSynthesis.speaking)) {
            stopAllAudioAndMic();
            return;
        }

        wave.style.opacity =
        "1";

      status.innerText =
        "Listening...";

      userText.innerText =
        "";

      aiText.innerText =
        "";

      isListening = true;
      recognition.start();
      }


      recognition.onresult = (e)=>{
        const text = e.results[0][0].transcript
        isListening = false;

        recognition.stop();

        askAssistant(text);
      };

      recognition.onerror = ()=>{
        isListening = false;
        resetIdleUI();
      }

      recognition.onend = ()=>{
        if (isListening) {
            isListening = false;
            resetIdleUI();
        }
      }


    }
    else{
        mic.onclick = () => {
            if ("speechSynthesis" in window && window.speechSynthesis.speaking) {
                stopAllAudioAndMic();
            }
        };
        status.innerText =
      "Type below to ask";
    }


})();