const socket = io();
const timerEl = document.getElementById('timer');
const periodEl = document.getElementById('period-id');
const historyTable = document.getElementById('history-table');
const betAmountInput = document.getElementById('bet-amount');
const statusMessage = document.getElementById('status-message');
const connectionStatus = document.getElementById('connection-status');
const balanceEl = document.getElementById('balance');

let gameActive = false;
let currentPeriodId = null;

// Helper function: Color को proper class में convert करो
function getColorClass(color) {
    const colorMap = {
        'Green': 'text-green-500',
        'Red': 'text-red-500',
        'Violet': 'text-purple-500'
    };
    return colorMap[color] || 'text-gray-500';
}

// Socket Connection Events
socket.on('connect', () => {
    connectionStatus.textContent = '● Online';
    connectionStatus.className = 'px-2 py-1 bg-green-600 rounded text-xs font-bold';
    statusMessage.textContent = '';
    console.log('Server से connect हो गए ✅');
});

socket.on('disconnect', () => {
    connectionStatus.textContent = '● Offline';
    connectionStatus.className = 'px-2 py-1 bg-red-600 rounded text-xs font-bold';
    disableButtons();
    showError('Server से connection टूट गया। कृपया फिर से कनेक्ट करें।');
});

// Initial Game Data Load करो
socket.on('init_game', (data) => {
    updateTimerUI(data.timeRemaining);
    periodEl.innerText = data.currentPeriodId;
    currentPeriodId = data.currentPeriodId;
    renderHistory(data.gameHistory);
    gameActive = true;
    enableButtons();
});

// Live Timer Update
socket.on('timer_update', (data) => {
    updateTimerUI(data.timeRemaining);
    periodEl.innerText = data.currentPeriodId;
    currentPeriodId = data.currentPeriodId;
    
    // अगर 5 सेकंड से कम रह गया तो betting बंद करो
    if (data.timeRemaining <= 5) {
        disableButtons();
    } else {
        enableButtons();
    }
});

// Round Khatam होने पर
socket.on('round_ended', (data) => {
    gameActive = false;
    disableButtons();
    
    // Alert दिखाओ
    const resultMessage = `🎉 Round ${data.result.periodId} Ended!\nWinning Color: ${data.result.color}\nNumber: ${data.result.number}`;
    alert(resultMessage);
    
    // Table में नया row जोड़ो
    addResultToTable(data.result);
    
    // Status message clear करो
    statusMessage.textContent = '';
});

// Bet Place होने पर Response
socket.on('bet_placed', (data) => {
    if (data.success) {
        balanceEl.innerText = data.updatedBalance.toFixed(2);
        statusMessage.textContent = `✓ ₹${data.amount} पर ${data.color} सफलतापूर्वक लगाया गया`;
        statusMessage.className = 'text-center text-xs text-green-400 mt-3 h-4';
        showSuccess(`${data.color} पर ₹${data.amount} लगा दिए गए!`);
        disableButtons();
    } else {
        showError(data.message || 'Bet लगाने में असफल');
    }
});

// Error Event
socket.on('error_event', (data) => {
    showError(data.message);
});

// Timer को UI में दिखाओ
function updateTimerUI(seconds) {
    const displaySeconds = seconds < 10 ? '0' + seconds : seconds;
    timerEl.innerText = `00:${displaySeconds}`;
}

// History को render करो
function renderHistory(history) {
    historyTable.innerHTML = history.map(row => `
        <tr class="border-b border-slate-800/30">
            <td class="py-2 text-gray-400">${row.periodId}</td>
            <td class="py-2 font-bold ${getColorClass(row.color)}">${row.color}</td>
            <td class="py-2 text-amber-400 font-bold">${row.number}</td>
        </tr>
    `).join('');
}

// नया Result Table में जोड़ो
function addResultToTable(result) {
    const row = `<tr class="border-b border-slate-800/30">
        <td class="py-2 text-gray-400">${result.periodId}</td>
        <td class="py-2 font-bold ${getColorClass(result.color)}">${result.color}</td>
        <td class="py-2 text-amber-400 font-bold">${result.number}</td>
    </tr>`;
    historyTable.insertAdjacentHTML('afterbegin', row);
}

// Bet Amount सेट करो
function setQuickBet(amount) {
    betAmountInput.value = amount;
}

// Bet लगाओ
function placeBet(color) {
    const amount = parseInt(betAmountInput.value);

    // Validation
    if (!amount || amount < 1) {
        showError('कृपया सही Bet Amount डाले���');
        return;
    }

    if (amount > 5000) {
        showError('अधिकतम Bet Amount ₹5,000 है');
        return;
    }

    if (!gameActive) {
        showError('अभी Bet नहीं लगा सकते। कृपया अगले राउंड का इंतज़ार करें।');
        return;
    }

    // Server को Bet भेजो
    socket.emit('place_bet', {
        color: color,
        amount: amount,
        periodId: currentPeriodId
    });

    statusMessage.textContent = `⏳ Placing bet on ${color}...`;
    statusMessage.className = 'text-center text-xs text-blue-400 mt-3 h-4';
}

// सभी Buttons को Disable करो
function disableButtons() {
    document.getElementById('btn-green').disabled = true;
    document.getElementById('btn-violet').disabled = true;
    document.getElementById('btn-red').disabled = true;
}

// सभी Buttons को Enable करो
function enableButtons() {
    document.getElementById('btn-green').disabled = false;
    document.getElementById('btn-violet').disabled = false;
    document.getElementById('btn-red').disabled = false;
}

// Error दिखाओ
function showError(message) {
    const errorNotif = document.getElementById('error-notification');
    document.getElementById('error-text').innerText = message;
    errorNotif.classList.remove('hidden');
    
    setTimeout(() => {
        errorNotif.classList.add('hidden');
    }, 3000);
}

// Success दिखाओ
function showSuccess(message) {
    const successNotif = document.getElementById('success-notification');
    document.getElementById('success-text').innerText = message;
    successNotif.classList.remove('hidden');
    
    setTimeout(() => {
        successNotif.classList.add('hidden');
    }, 2000);
}
