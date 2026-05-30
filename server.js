const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

// Static files serve करो
app.use(express.static('public'));
app.use(express.json());

// Game State
let gameState = {
  currentPeriodId: 1,
  timeRemaining: 30,
  gameActive: false,
  gameHistory: [],
  users: {}
};

// Default colors और numbers
const colors = ['Green', 'Red', 'Violet'];

// Random number और color generate करो (0-9 के बीच)
function generateResult() {
  const number = Math.floor(Math.random() * 10);
  const color = colors[Math.floor(Math.random() * colors.length)];
  return { number, color };
}

// Socket.io Connection
io.on('connection', (socket) => {
  console.log(`नया user connected: ${socket.id}`);

  // User data store करो
  gameState.users[socket.id] = {
    balance: 5000,
    currentBet: null,
    socketId: socket.id
  };

  // Initial game data भेजो
  socket.emit('init_game', {
    currentPeriodId: gameState.currentPeriodId,
    timeRemaining: gameState.timeRemaining,
    gameHistory: gameState.gameHistory.slice(-10) // Last 10 results
  });

  // Bet place करने का event
  socket.on('place_bet', (data) => {
    const user = gameState.users[socket.id];
    
    if (!user) {
      socket.emit('error_event', { message: 'User not found' });
      return;
    }

    const { color, amount, periodId } = data;

    // Validation
    if (amount < 1 || amount > 5000) {
      socket.emit('error_event', { message: 'Invalid bet amount' });
      return;
    }

    if (user.balance < amount) {
      socket.emit('error_event', { message: 'Insufficient balance' });
      return;
    }

    if (periodId !== gameState.currentPeriodId) {
      socket.emit('error_event', { message: 'Betting time over' });
      return;
    }

    // Balance से पैसे निकालो
    user.balance -= amount;

    // Bet store करो
    user.currentBet = {
      color: color,
      amount: amount,
      periodId: periodId
    };

    // Confirmation भेजो
    socket.emit('bet_placed', {
      success: true,
      color: color,
      amount: amount,
      updatedBalance: user.balance
    });

    console.log(`Bet placed: ${socket.id} - ${color} - ₹${amount}`);
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    delete gameState.users[socket.id];
  });
});

// Game Timer - हर 1 सेकंड में decrement करो
setInterval(() => {
  if (gameState.timeRemaining > 0) {
    gameState.timeRemaining--;
    
    // सभी को भेजो
    io.emit('timer_update', {
      timeRemaining: gameState.timeRemaining,
      currentPeriodId: gameState.currentPeriodId
    });

    // जब time 0 हो जाए तो round end करो
    if (gameState.timeRemaining === 0) {
      endRound();
    }
  }
}, 1000);

// Round खत्म करो
function endRound() {
  const result = generateResult();
  
  // Result को history में add करो
  gameState.gameHistory.push({
    periodId: gameState.currentPeriodId,
    color: result.color,
    number: result.number
  });

  // सभी users को भेजो
  for (const socketId in gameState.users) {
    const user = gameState.users[socketId];
    
    if (user.currentBet) {
      // अगर जीता तो 2x amount दो
      if (user.currentBet.color === result.color) {
        user.balance += user.currentBet.amount * 2;
      }
      user.currentBet = null;
    }
  }

  // सभी को round_ended भेजो
  io.emit('round_ended', {
    result: {
      periodId: gameState.currentPeriodId,
      color: result.color,
      number: result.number
    }
  });

  // अगला round शुरू करो
  gameState.currentPeriodId++;
  gameState.timeRemaining = 30;

  console.log(`Round ${gameState.currentPeriodId - 1} ended: ${result.color} - ${result.number}`);
}

// Server start करो
server.listen(PORT, () => {
  console.log(`NS Trading Server चल रहा है port ${PORT} पर 🚀`);
});
