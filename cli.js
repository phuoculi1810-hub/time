import readline from 'readline';
import WebSocket from 'ws';
import { parseTime, formatTime } from './utils/timeHelper.js';
import { beep } from './utils/sound.js';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Configuration
const SERVER_URL = process.env.SERVER_URL || 'ws://localhost:3000';
let ws = null;
let timers = [];
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;

function connectWebSocket() {
  return new Promise((resolve, reject) => {
    try {
      ws = new WebSocket(SERVER_URL);

      ws.on('open', () => {
        console.log('✅ Kết nối tới server thành công!');
        reconnectAttempts = 0;
        resolve();
      });

      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message);
          handleWebSocketMessage(data);
        } catch (error) {
          console.error('Lỗi parse message:', error);
        }
      });

      ws.on('close', () => {
        console.log('❌ Mất kết nối tới server');
        if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
          reconnectAttempts++;
          console.log(`Đang thử kết nối lại... (${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})`);
          setTimeout(() => connectWebSocket(), 2000);
        }
      });

      ws.on('error', (error) => {
        console.error('❌ WebSocket error:', error.message);
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
}

function handleWebSocketMessage(data) {
  const { type, data: msgData } = data;

  switch (type) {
    case 'timers_update':
      timers = msgData || [];
      break;

    case 'timers_list':
      timers = msgData || [];
      break;

    case 'timer_added':
      console.log(`✅ Đã thêm: ${data.title} (ID: ${data.id})`);
      break;

    case 'error':
      console.log(`❌ Lỗi: ${data.message}`);
      break;
  }
}

function displayMenu() {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   RAILWAY COUNTDOWN TIMER MANAGER      ║');
  console.log('║        (Online 24/7 trên Railway)       ║');
  console.log('╠════════════════════════════════════════╣');
  console.log('║ 1. Thêm bộ đếm ngược mới               ║');
  console.log('║ 2. Xem danh sách đếm ngược             ║');
  console.log('║ 3. Dừng/Tiếp tục bộ đếm               ║');
  console.log('║ 4. Xoá bộ đếm ngược                    ║');
  console.log('║ 5. Thoát                               ║');
  console.log('╚════════════════════════════════════════╝');
}

function promptUser() {
  rl.question('\nChọn tùy chọn (1-5): ', (choice) => {
    handleChoice(choice.trim());
  });
}

function handleChoice(choice) {
  switch (choice) {
    case '1':
      addNewTimer();
      break;
    case '2':
      listTimers();
      break;
    case '3':
      pauseTimer();
      break;
    case '4':
      deleteTimer();
      break;
    case '5':
      exitApp();
      break;
    default:
      console.log('❌ Lựa chọn không hợp lệ!');
      displayMenu();
      promptUser();
  }
}

function addNewTimer() {
  rl.question('\nNhập tên sự kiện (ví dụ: Boss, Rift): ', (title) => {
    rl.question('Nhập thời gian đếm ngược (ví dụ: 30m, 1h30m, 45s): ', (timeStr) => {
      try {
        const milliseconds = parseTime(timeStr);
        if (milliseconds <= 0) {
          console.log('❌ Thời gian phải lớn hơn 0!');
          displayMenu();
          promptUser();
          return;
        }

        if (!ws || ws.readyState !== WebSocket.OPEN) {
          console.log('❌ Chưa kết nối tới server');
          displayMenu();
          promptUser();
          return;
        }

        ws.send(JSON.stringify({
          action: 'add_timer',
          title,
          timeStr: milliseconds
        }));

        displayMenu();
        promptUser();
      } catch (error) {
        console.log(`❌ Lỗi: ${error.message}`);
        displayMenu();
        promptUser();
      }
    });
  });
}

function listTimers() {
  if (timers.length === 0) {
    console.log('\n⏱️  Không có bộ đếm ngược nào');
  } else {
    console.log('\n╔════════════════════════════════════════════════════╗');
    console.log('║         DANH SÁCH ĐỀM NGƯỢC HIỆN TẠI             ║');
    console.log('╠════════════════════════════════════════════════════╣');

    timers.forEach((timer) => {
      const status = timer.isRunning ? '▶️ ' : '⏸️ ';
      const remaining = formatTime(timer.remaining);
      const displayText = `${status} [ID: ${timer.id}] ${timer.title.padEnd(15)} | ${remaining}`;
      console.log(`║ ${displayText.padEnd(52)} ║`);
    });

    console.log('╚════════════════════════════════════════════════════╝');
  }

  displayMenu();
  promptUser();
}

function pauseTimer() {
  if (timers.length === 0) {
    console.log('\n⏱️  Không có bộ đếm ngược nào');
    displayMenu();
    promptUser();
    return;
  }

  rl.question('\nNhập ID bộ đếm để dừng/tiếp tục: ', (id) => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      console.log('❌ Chưa kết nối tới server');
      displayMenu();
      promptUser();
      return;
    }

    ws.send(JSON.stringify({
      action: 'pause_timer',
      id
    }));

    displayMenu();
    promptUser();
  });
}

function deleteTimer() {
  if (timers.length === 0) {
    console.log('\n⏱️  Không có bộ đếm ngược nào');
    displayMenu();
    promptUser();
    return;
  }

  rl.question('\nNhập ID bộ đếm để xoá: ', (id) => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      console.log('❌ Chưa kết nối tới server');
      displayMenu();
      promptUser();
      return;
    }

    ws.send(JSON.stringify({
      action: 'remove_timer',
      id
    }));

    displayMenu();
    promptUser();
  });
}

function exitApp() {
  console.log('\n👋 Tạm biệt!');
  if (ws) {
    ws.close();
  }
  rl.close();
  process.exit(0);
}

// Initialize
async function init() {
  console.log('\n🎮 Chào mừng đến Railway Countdown Timer Manager!\n');
  console.log(`📡 Đang kết nối tới: ${SERVER_URL}`);

  try {
    await connectWebSocket();
    displayMenu();
    promptUser();
  } catch (error) {
    console.error('❌ Không thể kết nối tới server:', error.message);
    console.log('\n💡 Hãy chắc chắn rằng server đang chạy:');
    console.log('   npm run start');
    process.exit(1);
  }
}

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
  exitApp();
});

// Start
init();
