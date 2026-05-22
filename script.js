let currentData = null;
let audioPlayer = new Audio();

const els = {
    loading: document.getElementById('loading'),
    content: document.getElementById('content'),
    error: document.getElementById('error'),
    questionText: document.getElementById('question-text'),
    answerText: document.getElementById('answer-text'),
    btnListenQuestion: document.getElementById('btn-listen-question'),
    btnListenAnswer: document.getElementById('btn-listen-answer'),
    btnNext: document.getElementById('btn-next'),
    btnToggleQuestion: document.getElementById('btn-toggle-question'),
    btnToggleAnswer: document.getElementById('btn-toggle-answer')
};

async function fetchQuestion() {
    setLoading(true);
    try {
        const res = await fetch('/api/question/random');
        if (!res.ok) throw new Error("Failed to fetch question");
        const data = await res.json();
        
        currentData = data;
        renderQuestion();
        
        // Desejável: pré-carregar os áudios (chamar a API de TTS antecipadamente de forma invisível)
        preloadAudio(data.question, "question");
        preloadAudio(data.answer, "answer");
        
    } catch (err) {
        showError(err.message);
    }
}

function renderQuestion() {
    els.questionText.textContent = currentData.question;
    els.questionText.classList.add('hidden');
    
    els.answerText.textContent = currentData.answer;
    els.answerText.classList.add('hidden');
    
    // Desabilita o botão e a transcrição da resposta por padrão
    els.btnListenAnswer.disabled = true;
    els.btnToggleAnswer.disabled = true;
    
    // Desabilita também a transcrição da pergunta por padrão
    els.btnToggleQuestion.disabled = true;
    
    setLoading(false);
}

async function preloadAudio(text, type) {
    const payload = { text, type };
    if (currentData && currentData.voice) {
        payload.voice = currentData.voice;
    }
    if (currentData && currentData.id !== undefined) {
        payload.id = currentData.id;
    }
    // Fazendo post sem esperar pelo play() para que o backend grave em cache
    fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    }).catch(e => console.error("Preload error", e));
}

function setLockState(isLocked, currentButton) {
    const actionButtons = [els.btnListenQuestion, els.btnListenAnswer, els.btnNext, els.btnToggleQuestion, els.btnToggleAnswer];
    actionButtons.forEach(btn => {
        if (btn !== currentButton) {
            btn.disabled = isLocked;
        }
    });
}

async function playTTS(text, buttonEl, type) {
    const originalText = buttonEl.innerHTML;
    buttonEl.innerHTML = '<span class="icon">⏳</span> Generating...';
    buttonEl.disabled = true;
    buttonEl.classList.add('loading');
    
    setLockState(true, buttonEl);

    const payload = { text, type };
    if (currentData && currentData.voice) {
        payload.voice = currentData.voice;
    }
    if (currentData && currentData.id !== undefined) {
        payload.id = currentData.id;
    }

    try {
        const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.detail || "Error generating TTS");
        }
        
        const data = await res.json();
        
        audioPlayer.src = data.audio_url;
        audioPlayer.play();
        
        buttonEl.innerHTML = '<span class="icon">▶️</span> Playing...';
        
        audioPlayer.onended = () => {
            buttonEl.innerHTML = originalText;
            buttonEl.disabled = false;
            buttonEl.classList.remove('loading');
            setLockState(false, buttonEl);
        };
        
        audioPlayer.onerror = () => {
            alert("Error playing audio.");
            buttonEl.innerHTML = originalText;
            buttonEl.disabled = false;
            buttonEl.classList.remove('loading');
            setLockState(false, buttonEl);
        }
        
    } catch (err) {
        console.error(err);
        alert(err.message);
        buttonEl.innerHTML = originalText;
        buttonEl.disabled = false;
        buttonEl.classList.remove('loading');
        setLockState(false, buttonEl);
    }
}

// Event Listeners
els.btnToggleQuestion.addEventListener('click', () => {
    els.questionText.classList.toggle('hidden');
});

els.btnToggleAnswer.addEventListener('click', () => {
    els.answerText.classList.toggle('hidden');
});

els.btnListenQuestion.addEventListener('click', () => {
    if (currentData) playTTS(currentData.question, els.btnListenQuestion, "question");
});

els.btnListenAnswer.addEventListener('click', () => {
    if (currentData) {
        playTTS(currentData.answer, els.btnListenAnswer, "answer");
    }
});

els.btnNext.addEventListener('click', () => {
    audioPlayer.pause();
    fetchQuestion();
});

// UI states
function setLoading(isLoading) {
    if (isLoading) {
        els.loading.classList.remove('hidden');
        els.content.classList.add('hidden');
        els.error.classList.add('hidden');
        els.btnNext.disabled = true;
    } else {
        els.loading.classList.add('hidden');
        els.content.classList.remove('hidden');
        els.error.classList.add('hidden');
        els.btnNext.disabled = false;
    }
}

function showError(msg) {
    els.loading.classList.add('hidden');
    els.content.classList.add('hidden');
    els.error.classList.remove('hidden');
    els.error.textContent = msg;
    els.btnNext.disabled = false;
}

// Init
fetchQuestion();
