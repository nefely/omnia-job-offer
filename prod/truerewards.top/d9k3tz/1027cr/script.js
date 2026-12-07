// 3-Question Survey Data
const SURVEY_QUESTIONS = [
  {
    id: "shopping_frequency",
    question: "How often do you shop for groceries for your household?",
    options: [
      "Once a week",
      "2–3 times a week",
      "A few times a month"
    ]
  },
  {
    id: "preferred_store_type",
    question: "Which type of grocery store do you visit most often?",
    options: [
      "Supercenters (Walmart, Target, Meijer)",
      "Traditional Supermarkets (Kroger, Publix, Safeway)",
      "Warehouse Clubs & Value Stores (Costco, Sam’s Club, Aldi)"
    ]
  },
  {
    id: "sample_preference",
    question: "Which types of free samples would you enjoy trying most?",
    options: [
      "Pantry Staples, Coffee & Snacks",
      "Household & Cleaning Essentials",
      "A Mix of Both Food & Household Items"
    ]
  }
];

// Survey State
let currentQuestionIndex = 0;
let isTransitioning = false;
const userAnswers = {};
let timerInterval = null;

// DOM Elements
const screens = {
  start: document.getElementById("screen-start"),
  quiz: document.getElementById("screen-quiz"),
  verify: document.getElementById("screen-verify"),
  final: document.getElementById("screen-final")
};

const btnStartSurvey = document.getElementById("btn-start-survey");
const quizStepLabel = document.getElementById("quiz-step-label");
const quizPercentLabel = document.getElementById("quiz-percent-label");
const quizProgressBar = document.getElementById("quiz-progress-bar");
const quizQuestionText = document.getElementById("quiz-question-text");
const quizOptionsContainer = document.getElementById("quiz-options-container");
const matchedPackSummary = document.getElementById("matched-pack-summary");
const countdownTimerEl = document.getElementById("countdown-timer");

/**
 * Switches the visible screen card smoothly
 */
function showScreen(screenKey) {
  Object.values(screens).forEach((el) => {
    if (el) el.classList.remove("active");
  });
  if (screens[screenKey]) {
    screens[screenKey].classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

/**
 * Renders the current survey question, progress bar, and option cards
 */
function renderQuestion(index) {
  isTransitioning = false;
  const total = SURVEY_QUESTIONS.length;
  const current = SURVEY_QUESTIONS[index];
  const percent = Math.round(((index + 1) / total) * 100);

  quizStepLabel.textContent = `Question ${index + 1} of ${total}`;
  quizPercentLabel.textContent = `${percent}%`;
  quizProgressBar.style.width = `${percent}%`;
  quizQuestionText.textContent = current.question;

  quizOptionsContainer.innerHTML = "";

  current.options.forEach((optionText) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-card";
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", "false");

    btn.innerHTML = `
      <span>${optionText}</span>
      <span class="option-indicator" aria-hidden="true">
        <svg class="w-4 h-4 text-white opacity-0 transition-opacity duration-150" viewBox="0 0 20 20" fill="none">
          <path d="M4.5 10.5L8.2 14.2L15.5 6.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </span>
    `;

    btn.addEventListener("click", () => {
      if (isTransitioning) return;
      isTransitioning = true;

      // Highlight selected card
      quizOptionsContainer.querySelectorAll(".option-card").forEach((card) => {
        card.classList.remove("selected");
        card.setAttribute("aria-checked", "false");
        const svg = card.querySelector("svg");
        if (svg) svg.classList.add("opacity-0");
      });

      btn.classList.add("selected");
      btn.setAttribute("aria-checked", "true");
      const activeSvg = btn.querySelector("svg");
      if (activeSvg) activeSvg.classList.remove("opacity-0");

      userAnswers[current.id] = optionText;

      // Advance after 300ms
      setTimeout(() => {
        if (currentQuestionIndex < SURVEY_QUESTIONS.length - 1) {
          currentQuestionIndex++;
          renderQuestion(currentQuestionIndex);
        } else {
          startVerificationSequence();
        }
      }, 300);
    });

    quizOptionsContainer.appendChild(btn);
  });
}

/**
 * Marks a verification checklist row as completed with a green checkmark
 */
function tickVerifyStep(stepNumber) {
  const itemEl = document.getElementById(`verify-item-${stepNumber}`);
  const iconEl = document.getElementById(`verify-icon-${stepNumber}`);

  if (itemEl) {
    itemEl.classList.remove("text-slate-400");
    itemEl.classList.add("text-[#0F2942]", "font-semibold");
  }

  if (iconEl) {
    iconEl.className =
      "w-7 h-7 rounded-full bg-[#15803D] border-2 border-[#15803D] text-white flex items-center justify-center shrink-0 text-[14px] font-bold";
    iconEl.innerHTML = "&#10003;";
  }
}

/**
 * Runs the 3.6-second extended verification loading screen
 * Ticks items at 0.4s, 1.5s, and 2.6s, then transitions to Screen 4 at 3.6s
 */
function startVerificationSequence() {
  showScreen("verify");

  setTimeout(() => tickVerifyStep(1), 400);
  setTimeout(() => tickVerifyStep(2), 1500);
  setTimeout(() => tickVerifyStep(3), 2600);

  setTimeout(() => {
    prepareFinalScreen();
    showScreen("final");
  }, 3600);
}

/**
 * Populates Final CTA screen with Q3 choice and live countdown
 */
function prepareFinalScreen() {
  const chosenSampleType =
    userAnswers.sample_preference || "A Mix of Both Food & Household Items";

  matchedPackSummary.innerHTML =
    `Based on your answers, you have been matched with our US 50+ Household Sample Pack customized for: <strong>${chosenSampleType}</strong>.`;

  startCountdownTimer(4 * 60 + 59); // 04:59
}

/**
 * Live countdown timer ticking down every second in MM:SS format
 */
function startCountdownTimer(durationSeconds) {
  if (timerInterval) clearInterval(timerInterval);
  let remaining = durationSeconds;

  function updateDisplay() {
    const mins = Math.floor(remaining / 60);
    const secs = remaining % 60;
    countdownTimerEl.textContent =
      String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  updateDisplay();

  timerInterval = setInterval(() => {
    if (remaining > 0) {
      remaining--;
      updateDisplay();
    } else {
      clearInterval(timerInterval);
    }
  }, 1000);
}

// Start Survey CTA Listener
btnStartSurvey.addEventListener("click", () => {
  currentQuestionIndex = 0;
  renderQuestion(currentQuestionIndex);
  showScreen("quiz");
});

// Offer link click handler
var isClicked = false;

$(".offer_link").click(function(e){
    e.preventDefault();

    if (isClicked) return;
    isClicked = true;

    fbq('track', 'PageView');

    setTimeout(() => {
        window.location.href = $(this).attr("href");
    }, 500);

    setTimeout(() => {
        isClicked = false;
    }, 5000);
});
