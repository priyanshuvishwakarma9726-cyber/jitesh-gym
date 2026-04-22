const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const toast = (message) => {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
};

window.addEventListener("load", () => {
  setTimeout(() => $("#loader").classList.add("hide"), 350);
  drawProgress();
});

const reveals = $$(".reveal");
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("in");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
reveals.forEach((el) => revealObserver.observe(el));

$("#menuToggle").addEventListener("click", () => {
  const links = $("#navLinks");
  links.classList.toggle("open");
  $("#menuToggle").setAttribute("aria-expanded", String(links.classList.contains("open")));
});

$$(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => $("#navLinks").classList.remove("open"));
});

$("#themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("light");
  const light = document.body.classList.contains("light");
  $("#themeToggle").textContent = light ? "Moon" : "Sun";
});

let audioContext;
let oscillator;
let gain;

const stopMusic = () => {
  if (oscillator) {
    oscillator.stop();
    oscillator.disconnect();
    oscillator = null;
  }
  $("#musicToggle").textContent = "Music: Off";
};

$("#musicToggle").addEventListener("click", async () => {
  if (oscillator) {
    stopMusic();
    return;
  }
  audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
  await audioContext.resume();
  oscillator = audioContext.createOscillator();
  gain = audioContext.createGain();
  oscillator.type = "sawtooth";
  oscillator.frequency.value = 52;
  gain.gain.value = 0.025;
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start();
  $("#musicToggle").textContent = "Music: On";
});

const offerTarget = new Date();
offerTarget.setDate(offerTarget.getDate() + 7);
offerTarget.setHours(23, 59, 59, 0);

const updateCountdown = () => {
  const diff = Math.max(0, offerTarget - new Date());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor(diff / 3600000) % 24;
  const mins = Math.floor(diff / 60000) % 60;
  const secs = Math.floor(diff / 1000) % 60;
  $("#countdown").textContent = `${days}d ${String(hours).padStart(2, "0")}h ${String(mins).padStart(2, "0")}m ${String(secs).padStart(2, "0")}s`;
};
updateCountdown();
setInterval(updateCountdown, 1000);

const billingButtons = $$(".billing-toggle button");
billingButtons.forEach((button) => {
  button.addEventListener("click", () => {
    billingButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const billing = button.dataset.billing;
    $$(".price").forEach((price) => {
      const value = Number(price.dataset[billing]);
      price.textContent = `Rs. ${value.toLocaleString("en-IN")}`;
    });
  });
});

$("#applyCoupon").addEventListener("click", () => {
  const code = $("#coupon").value.trim().toUpperCase();
  $("#couponMessage").textContent = code === "BEAST20" ? "Coupon applied: 20% off demo discount." : "Try BEAST20 for this demo.";
});

$$(".buy-plan").forEach((button) => {
  button.addEventListener("click", () => toast(`${button.dataset.plan} selected. Payment gateway can connect here.`));
});

$$(".book-slot").forEach((button) => {
  button.addEventListener("click", () => {
    button.textContent = "Booked";
    button.disabled = true;
    toast("Slot booked. Reminder notification demo created.");
  });
});

$$(".book-trainer").forEach((button) => {
  button.addEventListener("click", () => toast("Trainer booking request saved."));
});

$("#trialForm").addEventListener("submit", (event) => {
  event.preventDefault();
  event.target.reset();
  toast("Free trial booked. WhatsApp confirmation demo ready.");
});

$("#inquiryForm").addEventListener("submit", (event) => {
  event.preventDefault();
  event.target.reset();
  toast("Inquiry submitted. Connect this to Formspree or Google Sheets for free.");
});

$("#bmiBtn").addEventListener("click", () => {
  const h = Number($("#height").value) / 100;
  const w = Number($("#weight").value);
  if (!h || !w) {
    $("#bmiResult").textContent = "Enter height and weight first.";
    return;
  }
  const bmi = w / (h * h);
  const label = bmi < 18.5 ? "underweight" : bmi < 25 ? "healthy" : bmi < 30 ? "overweight" : "obese range";
  $("#bmiResult").textContent = `BMI: ${bmi.toFixed(1)} - ${label}. Ask a trainer before major diet changes.`;
});

$("#dietBtn").addEventListener("click", () => {
  const goal = $("#dietGoal").value;
  const plans = {
    "Fat loss": "High protein breakfast, dal/roti or rice bowl lunch, paneer/eggs/chicken dinner, 8k steps, no liquid calories.",
    "Muscle gain": "Calorie surplus, protein every meal, banana + peanut butter snack, progressive strength training, sleep 7+ hours.",
    "Maintenance": "Balanced plate, protein + fiber each meal, 3 strength sessions, 2 mobility days, weekend meal control."
  };
  $("#dietResult").textContent = plans[goal];
});

$("#workoutBtn").addEventListener("click", () => {
  const level = $("#workoutLevel").value;
  const workouts = {
    Beginner: "3 days: full body machines, 2 sets each, 20 min walk finish.",
    Intermediate: "5 days: push, pull, legs, upper, conditioning. Track weights weekly.",
    Advanced: "6 days: strength block + hypertrophy accessories + loaded carries + mobility."
  };
  $("#workoutResult").textContent = workouts[level];
});

const searchData = [
  ["Membership plans", "#plans"],
  ["Class booking", "#classes"],
  ["Trainer profiles", "#trainers"],
  ["BMI calculator", "#tools"],
  ["AI diet suggestion", "#tools"],
  ["Member dashboard", "#dashboard"],
  ["Transformation gallery", "#gallery"],
  ["Reviews", "#reviews"],
  ["Shop supplements", "#shop"],
  ["Blog fitness tips", "#blog"],
  ["Location contact", "#contact"]
];

const runSearch = (query) => {
  const results = $("#searchResults");
  results.innerHTML = "";
  if (!query.trim()) {
    results.classList.remove("show");
    return;
  }
  const matches = searchData.filter(([label]) => label.toLowerCase().includes(query.toLowerCase())).slice(0, 6);
  if (!matches.length) {
    results.innerHTML = "<span>No result found. Try plans, trainer, diet, BMI, contact.</span>";
  } else {
    matches.forEach(([label, href]) => {
      const link = document.createElement("a");
      link.href = href;
      link.textContent = label;
      link.addEventListener("click", () => results.classList.remove("show"));
      results.appendChild(link);
    });
  }
  results.classList.add("show");
};

$("#searchInput").addEventListener("input", (event) => runSearch(event.target.value));
$("#searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const first = $("#searchResults a");
  if (first) first.click();
});

$("#voiceBtn").addEventListener("click", () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    toast("Voice search is not supported in this browser.");
    return;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.onresult = (event) => {
    const text = event.results[0][0].transcript;
    $("#searchInput").value = text;
    runSearch(text);
  };
  recognition.start();
  toast("Listening for voice search...");
});

function drawProgress() {
  const canvas = $("#progressChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const points = [42, 48, 51, 59, 64, 72, 81, 88];
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(255,255,255,.16)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    const y = 20 + i * 32;
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(width - 20, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "#00e5ff";
  ctx.lineWidth = 5;
  ctx.beginPath();
  points.forEach((point, index) => {
    const x = 28 + index * ((width - 56) / (points.length - 1));
    const y = height - 24 - point * 1.35;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.fillStyle = "#ff2d35";
  points.forEach((point, index) => {
    const x = 28 + index * ((width - 56) / (points.length - 1));
    const y = height - 24 - point * 1.35;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  });
}
