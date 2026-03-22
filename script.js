const questions = [
    "Sudden phone call from Thalapathy Vijay... what is the first thing you tell him?",
    "Breaking News: Your failed exam paper is suddenly broadcast on TV while you are watching with your family. What's your escape plan?",
    "Your dad accidentally finds your FLAMES game paper at home. How do you plan your grand escape?",
    "If you were living in a 'delulu' world right now like in Sarvam Maya, what would your new reality look like?",
    "You slept through your entire 3-hour semester exam like in the movie Dragon. How do you feel when you wake up?",
    "Time for the truth! Burst one completely funny and harmless secret that nobody in this classroom knows about you.",
    "Without overthinking: What is the single most important thing in your life right now?",
    "Secret Agent Mode: You are caught by aliens during a secret rescue mission. How do you negotiate your release to get back to Earth?",
    "Tragedy strikes: Your most important semester test auto-submits before you answer question 1. What is your immediate reaction?",
    "You get stuck in an elevator for 5 hours with your strictest professor. How do you survive the awkward silence?",
    "You have the superpower to erase one memory from your best friend's mind. Which embarrassing moment are you deleting?",
    "If you had to give a 5-minute TED Talk right this second with zero preparation, what topic could you speak about?",
    "You find a magic wallet with unlimited money, but you can only buy things that start with your name's first letter. What are you buying?",
    "You are hired to play a villain in a Kollywood movie. What is your dramatic, iconic dialogue before the hero arrives?",
    "When was the exact last time you lied, and what was the lie about?",
    "If you could time travel and change one single thing in your past, what would it be?"
];

// Shuffle questions logic
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}
shuffleArray(questions);
let currentQuestionIndex = 0;

const excludedNumbers = [4, 5, 11, 12, 18, 25];
const validNumbers = [];
for (let i = 1; i <= 63; i++) {
    if (!excludedNumbers.includes(i)) validNumbers.push(i);
}

// Elements
const startScreen = document.getElementById('start-screen');
const wheelScreen = document.getElementById('wheel-screen');
const gameScreen = document.getElementById('game-screen');
const questionOverlay = document.getElementById('question-overlay');

const startBtn = document.getElementById('start-btn');
const proceedBtn = document.getElementById('proceed-to-bubbles-btn');
const nextPlayerBtn = document.getElementById('next-player-btn');
const closeQuestionBtn = document.getElementById('close-question-btn');

const wheel = document.getElementById('wheel');
const wheelNumber = document.getElementById('wheel-number');
const playerResult = document.getElementById('player-result');
const selectedPlayerEl = document.getElementById('selected-player');
const currentPlayerNav = document.getElementById('current-player-nav');
const bubbleContainer = document.getElementById('bubble-container');
const questionText = document.getElementById('question-text');

let currentPlayer = null;
let spinCount = 0;
let currentTurnType = 'boy'; // Alternates between Boy (1-32) and Girl (33-63)
let bubblesCreated = false;
let poppedBubblesCount = 0;
let audioCtx;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

function playPopSound() {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1500, audioCtx.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(1, audioCtx.currentTime + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
}

function playTickSound() {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(400, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.05);
    
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
}

function switchScreen(hideElement, showElement) {
    hideElement.classList.remove('active');
    showElement.classList.add('active');
}

startBtn.addEventListener('click', () => {
    initAudio();
    switchScreen(startScreen, wheelScreen);
    setTimeout(startWheelSpin, 300);
});

proceedBtn.addEventListener('click', () => {
    switchScreen(wheelScreen, gameScreen);
    if (!bubblesCreated) {
        createBubbles();
        bubblesCreated = true;
    }
});

nextPlayerBtn.addEventListener('click', () => {
    switchScreen(gameScreen, wheelScreen);
    playerResult.classList.add('hidden');
    setTimeout(startWheelSpin, 300);
});

closeQuestionBtn.addEventListener('click', () => {
    questionOverlay.classList.remove('show');
    setTimeout(() => {
        questionOverlay.classList.add('hidden');
        if (poppedBubblesCount >= 15) {
            switchScreen(gameScreen, document.getElementById('game-over-screen'));
        }
    }, 500);
});

function startWheelSpin() {
    wheel.classList.add('spinning');
    let spins = 0;
    const maxSpins = 30 + Math.floor(Math.random() * 10); // Randomize spin length slightly
    const intervalTime = 80;
    
    const spinInterval = setInterval(() => {
        playTickSound();
        const randomNum = validNumbers[Math.floor(Math.random() * validNumbers.length)];
        wheelNumber.textContent = randomNum;
        spins++;
        
        if (spins >= maxSpins) {
            clearInterval(spinInterval);
            finishSpin();
        }
    }, intervalTime);
}

function finishSpin() {
    spinCount++;
    wheel.classList.remove('spinning');
    
    // Choose pool based on current alternating pattern
    const boyPool = validNumbers.filter(n => n <= 32);
    const girlPool = validNumbers.filter(n => n > 32);
    const pool = currentTurnType === 'boy' ? boyPool : girlPool;
    
    // Toggle for next player
    currentTurnType = currentTurnType === 'boy' ? 'girl' : 'boy';
    
    let finalResult = pool[Math.floor(Math.random() * pool.length)];
    
    // The 3rd spin ALWAYS lands on Player 22
    if (spinCount === 3) {
        finalResult = 22;
    }
    
    wheelNumber.textContent = finalResult;
    currentPlayer = finalResult;
    
    // Play a final longer sound
    if (audioCtx) {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.4);
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.5);
    }
    
    setTimeout(() => {
        selectedPlayerEl.textContent = finalResult;
        currentPlayerNav.textContent = finalResult;
        playerResult.classList.remove('hidden');
        playerResult.style.animation = "fadeIn 0.5s ease-out";
    }, 500);
}

function createBubbles() {
    bubbleContainer.innerHTML = '';
    
    for (let i = 0; i < 15; i++) {
        const bubble = document.createElement('div');
        bubble.classList.add('bubble');
        bubble.textContent = "?"; 
        
        // Random positioning
        const size = window.innerWidth < 480 ? 55 : (window.innerWidth < 768 ? 70 : 90);
        
        // Ensure starting positions are comfortably inside screen
        const headerHeight = window.innerWidth < 768 ? 160 : 120;
        const padding = 20;
        const startX = Math.random() * (window.innerWidth - size - padding * 2) + padding;
        const startY = Math.random() * (window.innerHeight - size - headerHeight - padding) + headerHeight;
        
        bubble.style.left = `${startX}px`;
        bubble.style.top = `${startY}px`;
        
        // Scale random float animations proportionally to screen size
        const floatScale = window.innerWidth < 480 ? 80 : (window.innerWidth < 768 ? 150 : 250);
        const moveX = (Math.random() - 0.5) * floatScale; 
        const moveY = (Math.random() - 0.5) * floatScale;
        const duration = 4 + Math.random() * 4;
        
        bubble.style.setProperty('--move-x', `${moveX}px`);
        bubble.style.setProperty('--move-y', `${moveY}px`);
        bubble.style.setProperty('--float-duration', `${duration}s`);
        
        // Hover and click logic
        bubble.addEventListener('click', () => {
            playPopSound();
            bubble.classList.add('popped');
            poppedBubblesCount++;
            
            setTimeout(() => {
                showQuestion();
            }, 300);
        });
        
        bubbleContainer.appendChild(bubble);
    }
}

function showQuestion() {
    if (currentPlayer === 22) {
        questionText.textContent = "You wake up tomorrow morning and your gender has magically swapped. What is the very first thing you do?";
    } else {
        // Show current question and increment
        questionText.textContent = questions[currentQuestionIndex];
        currentQuestionIndex = (currentQuestionIndex + 1) % questions.length;
    }
    
    questionOverlay.classList.remove('hidden');
    setTimeout(() => {
        questionOverlay.classList.add('show');
    }, 20);
}
