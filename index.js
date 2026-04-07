const TelegramBot = require('node-telegram-bot-api');
const express = require('express');

// 🌐 SERVER (Render ke liye zaroori)
const app = express();
app.get('/', (req, res) => res.send("Bot Alive 🔥"));
app.listen(3000, () => console.log("Server running"));

// 🔐 TOKEN (Render se aayega)
const token = process.env.TELEGRAM_BOT_TOKEN;

const bot = new TelegramBot(token, { polling: true });

console.log("Bot started...");

// 📊 DATA
let history = [];
let lastPrediction = null;

let stats = {
  correct: 0,
  wrong: 0
};

let balance = 0;
let lastBet = 1;
let lossStreak = 0;

// 🔥 PATTERN MEMORY
let patternData = `TDTDTDDTTTDDDTDTDTDTDDTTTDDDTDTTTDDDTDTDTDDTTTTDDDTDTDTDTDDT`;

// START
bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id,
`🤖 AI PREDICTOR READY 🔥

Send:
D = 🐉 Dragon
T = 🐯 Tiger`);
});

// MESSAGE
bot.on("message", (msg) => {
  let text = msg.text?.toUpperCase();

  if (text === "D" || text === "T") {
    verify(text);
    history.unshift(text);

    let result = predictAI();
    bot.sendMessage(msg.chat.id, result);
  }
});

// 🔥 AI ENGINE
function predictAI() {
  if (history.length < 6) return "⚠️ Not enough data";

  let scoreD = 0;
  let scoreT = 0;
  let details = [];

  // PATTERN x2
  let last2 = history.slice(0,2).join("");
  let prev2 = history.slice(2,4).join("");
  if (last2 === prev2) {
    last2[0] === "D" ? scoreD += 2 : scoreT += 2;
    details.push("Pattern x2");
  }

  // PATTERN x3
  let last3 = history.slice(0,3).join("");
  let prev3 = history.slice(3,6).join("");
  if (last3 === prev3) {
    last3[0] === "D" ? scoreD += 3 : scoreT += 3;
    details.push("Pattern x3");
  }

  // STREAK
  let streak = countStreak();

  if (streak.count >= 3) {
    streak.value === "D" ? scoreD += 2 : scoreT += 2;
    details.push("Streak");
  }

  if (streak.count >= 4) {
    streak.value === "D" ? scoreT += 3 : scoreD += 3;
    details.push("Reverse");
  }

  if (streak.count >= 5) {
    streak.value === "D" ? scoreT += 4 : scoreD += 4;
    details.push("Heavy Reverse");
  }

  // TREND
  let last10 = history.slice(0,10);
  let d = last10.filter(x => x === "D").length;
  let t = last10.filter(x => x === "T").length;

  if (d > t) scoreD += 2;
  if (t > d) scoreT += 2;

  if (Math.abs(d - t) >= 4) {
    d > t ? scoreD += 3 : scoreT += 3;
    details.push("Strong Trend");
  }

  // MOMENTUM
  if (history[0] === history[1]) {
    history[0] === "D" ? scoreD++ : scoreT++;
    details.push("Momentum");
  }

  // MEMORY MATCH
  let recent = history.slice(0,8).join("");
  if (patternData.includes(recent)) {
    let index = patternData.indexOf(recent);
    let next = patternData[index + recent.length];

    if (next === "D") scoreD += 4;
    if (next === "T") scoreT += 4;

    details.push("Memory Match 🔥");
  }

  // FINAL DECISION
  let prediction = "";
  let confidence = 60;
  let diff = Math.abs(scoreD - scoreT);

  if (scoreD > scoreT) {
    prediction = "🐉 Dragon";
    confidence += diff * 10;
  } else if (scoreT > scoreD) {
    prediction = "🐯 Tiger";
    confidence += diff * 10;
  } else {
    prediction = history[0] === "D" ? "🐉 Dragon" : "🐯 Tiger";
    confidence = 65;
    details.push("Tie Breaker");
  }

  // BET SYSTEM
  let bet = 1;
  if (lossStreak > 0) {
    bet = lastBet * 2;
  }
  lastBet = bet;

  if (confidence >= 75) {
    details.push("🔥 CONFIRM");
  }

  lastPrediction = prediction;

  return `
━━━━━━━━━━━━━━━
🎯 Prediction: ${prediction}
📊 Confidence: ${confidence}%

💰 Bet: ${bet}
📉 Balance: ${balance}

🧠 AI:
${details.join(" | ")}

📊 Accuracy: ${getAccuracy()}%
━━━━━━━━━━━━━━━
🔥 ALWAYS ACTIVE
`;
}

// VERIFY
function verify(actual) {
  if (!lastPrediction) return;

  if (
    (lastPrediction.includes("Dragon") && actual === "D") ||
    (lastPrediction.includes("Tiger") && actual === "T")
  ) {
    stats.correct++;
    balance += lastBet;
    lossStreak = 0;
  } else {
    stats.wrong++;
    balance -= lastBet;
    lossStreak++;
  }
}

// ACCURACY
function getAccuracy() {
  let total = stats.correct + stats.wrong;
  if (!total) return 0;
  return Math.round((stats.correct / total) * 100);
}

// STREAK
function countStreak() {
  let first = history[0];
  let count = 1;

  for (let i = 1; i < history.length; i++) {
    if (history[i] === first) count++;
    else break;
  }

  return { value: first, count: count };
      }
