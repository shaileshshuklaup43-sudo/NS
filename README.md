# 🎮 NS Trading - Color Trading Game Platform

## विवरण
NS Trading एक रीयल-टाइम कलर ट्रेडिंग गेम प्लेटफॉर्म है जहां खिलाड़ी तीन रंगों (Green, Red, Violet) में से चुनकर बेट लगा सकते हैं।

## 🚀 विशेषताएं
- ✅ रीयल-टाइम गेम अपडेट (Socket.io)
- ✅ Live Timer (30 सेकंड प्रति राउंड)
- ✅ Balance Management
- ✅ Bet History
- ✅ Responsive Design (Tailwind CSS)
- ✅ Error Handling
- ✅ Connection Status Indicator

## 📋 Prerequisites
- Node.js (v14 या अधिक)
- npm (Node Package Manager)

## ⚡ Installation

### 1. Repository Clone करें
```bash
git clone https://github.com/shaileshshuklaup43-sudo/NS.git
cd NS
```

### 2. Dependencies Install करें
```bash
npm install
```

### 3. Server शुरू करें
```bash
npm start
```

या Development Mode में:
```bash
npm run dev
```

### 4. Browser में खोलें
```
http://localhost:3000
```

## 📁 Folder Structure
```
NS/
├── server.js           # Main server file
├── package.json        # Dependencies
├── .env               # Environment variables
├── .gitignore         # Git ignore file
├── README.md          # यह फाइल
└── public/
    ├── index.html     # Main HTML
    └── js/
        └── game.js    # Game logic
```

## 🎮 कैसे खेलें?

1. **Balance Check करें**: शुरुआत में ₹5,000 balance मिलता है
2. **Bet Amount डालें**: न्यूनतम ₹1 और अधिकतम ₹5,000
3. **Color चुनें**: Green, Red, या Violet
4. **Result देखें**: 30 सेकंड के बाद विजेता रंग घोषित होता है
5. **Winning**: अगर आप सही रंग चुनते हैं तो 2x amount जीतते हैं

## 🎯 Game Rules
- हर राउंड 30 सेकंड का होता है
- आप अंतिम 5 सेकंड में बेट नहीं लगा सकते
- गलत रंग चुनने पर बेट amount खो जाता है
- सही रंग चुनने पर 2x रिटर्न मिलता है
- Balance 0 हो सकता है

## 🛠 Technology Stack
- **Frontend**: HTML5, Tailwind CSS, JavaScript
- **Backend**: Node.js, Express.js
- **Real-time**: Socket.io
- **Database**: Not Implemented (In-memory storage)

## 📝 API Events (Socket.io)

### Client से Server
- `place_bet`: Bet लगाने के लिए
  ```javascript
  socket.emit('place_bet', {
    color: 'Green',
    amount: 100,
    periodId: 1
  });
  ```

### Server से Client
- `init_game`: शुरुआती डेटा
- `timer_update`: Timer अपडेट
- `round_ended`: राउंड खत्म होने पर
- `bet_placed`: Bet स्वीकार होने पर
- `error_event`: Error होने पर

## 🔒 Environment Variables
```
PORT=3000
NODE_ENV=development
```

## 📞 Support
किसी समस्या के लिए GitHub issues खोलें।

## 📄 License
ISC

---
**Made with ❤️ by Shailesh Shukla**
