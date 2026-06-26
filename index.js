import readline from 'readline';
import { beep } from './utils/sound.js';
import { formatTime, parseTime } from './utils/timeHelper.js';
import CountdownManager from './lib/CountdownManager.js';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const manager = new CountdownManager();

function displayMenu() {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   RAILWAY COUNTDOWN TIMER MANAGER      ║');
  console.log('╠════════════════════════════════════════╣');
  console.log('║ 1. Thêm bộ đếm ngược mới               ║');
  console.log('║ 2. Xem danh sách đếm ngược             ║');
  console.log('║ 3. Dừng bộ đếm ngược                   ║');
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
      stopTimer();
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
        
        manager.addTimer(title, milliseconds);
        console.log(`✅ Đã thêm: ${title} | ${timeStr}`);
        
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
  const timers = manager.getTimers();
  
  if (timers.length === 0) {
    console.log('\n⏱️  Không có bộ đếm ngược nào');
  } else {
    console.log('\n╔════════════════════════════════════════════════════╗');
    console.log('║         DANH SÁCH ĐỀM NGƯỢC HIỆN TẠI             ║');
    console.log('╠════════════════════════════════════════════════════╣');
    
    timers.forEach((timer) => {
      const status = timer.isRunning ? '▶️ ' : '⏸️ ';
      const remaining = formatTime(timer.remaining);
      console.log(`║ ${status} [ID: ${timer.id}] ${timer.title.padEnd(15)} | ${remaining.padEnd(10)} ║`);
    });
    
    console.log('╚════════════════════════════════════════════════════╝');
  }
  
  displayMenu();
  promptUser();
}

function stopTimer() {
  const timers = manager.getTimers();
  
  if (timers.length === 0) {
    console.log('\n⏱️  Không có bộ đếm ngược nào');
    displayMenu();
    promptUser();
    return;
  }
  
  rl.question('\nNhập ID bộ đếm để dừng: ', (id) => {
    try {
      manager.pauseTimer(id);
      console.log('✅ Đã dừng bộ đếm');
    } catch (error) {
      console.log(`❌ ${error.message}`);
    }
    
    displayMenu();
    promptUser();
  });
}

function deleteTimer() {
  const timers = manager.getTimers();
  
  if (timers.length === 0) {
    console.log('\n⏱️  Không có bộ đếm ngược nào');
    displayMenu();
    promptUser();
    return;
  }
  
  rl.question('\nNhập ID bộ đếm để xoá: ', (id) => {
    try {
      manager.removeTimer(id);
      console.log('✅ Đã xoá bộ đếm');
    } catch (error) {
      console.log(`❌ ${error.message}`);
    }
    
    displayMenu();
    promptUser();
  });
}

function exitApp() {
  console.log('\n👋 Tạm biệt!');
  manager.stopAll();
  rl.close();
  process.exit(0);
}

// Initialize
console.log('\n🎮 Chào mừng đến Railway Countdown Timer Manager!\n');
displayMenu();
promptUser();

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
  exitApp();
});
