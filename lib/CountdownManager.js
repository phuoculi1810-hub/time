import { v4 as uuidv4 } from 'crypto';
import { randomUUID } from 'crypto';
import { beep } from '../utils/sound.js';
import { formatTime } from '../utils/timeHelper.js';

class CountdownManager {
  constructor() {
    this.timers = new Map();
    this.intervals = new Map();
  }

  addTimer(title, milliseconds) {
    const id = randomUUID().slice(0, 8);
    
    const timer = {
      id,
      title,
      duration: milliseconds,
      remaining: milliseconds,
      isRunning: true,
      startTime: Date.now(),
      pausedTime: 0,
    };

    this.timers.set(id, timer);
    this.startCountdown(id);
    
    return id;
  }

  startCountdown(id) {
    if (this.intervals.has(id)) {
      clearInterval(this.intervals.get(id));
    }

    const timer = this.timers.get(id);
    const updateInterval = 100; // Update every 100ms for smooth display

    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = now - timer.startTime - timer.pausedTime;
      timer.remaining = timer.duration - elapsed;

      // Clear console and display current status
      console.clear();
      this.displayAllTimers();

      // Check if time is up
      if (timer.remaining <= 0) {
        timer.remaining = 0;
        timer.isRunning = false;
        clearInterval(interval);
        this.intervals.delete(id);
        
        this.onTimerComplete(id);
      }
    }, updateInterval);

    this.intervals.set(id, interval);
  }

  onTimerComplete(id) {
    const timer = this.timers.get(id);
    console.clear();
    console.log('\n');
    console.log('╔═══════════════════════════════════════╗');
    console.log('║                                       ║');
    console.log(`║  ⏰ ${timer.title.padEnd(28)} HẾT GIỜ! ║`);
    console.log('║                                       ║');
    console.log('╚═══════════════════════════════════════╝');
    
    // Sound notification
    beep();
    setTimeout(() => beep(), 300);
    setTimeout(() => beep(), 600);
  }

  pauseTimer(id) {
    const timer = this.timers.get(id);
    if (!timer) throw new Error(`Không tìm thấy bộ đếm với ID: ${id}`);
    
    if (timer.isRunning) {
      timer.isRunning = false;
      timer.pausedTime += Date.now() - timer.startTime;
      timer.startTime = Date.now();
    } else {
      timer.isRunning = true;
      timer.startTime = Date.now();
    }
  }

  removeTimer(id) {
    const timer = this.timers.get(id);
    if (!timer) throw new Error(`Không tìm thấy bộ đếm với ID: ${id}`);
    
    if (this.intervals.has(id)) {
      clearInterval(this.intervals.get(id));
      this.intervals.delete(id);
    }
    
    this.timers.delete(id);
  }

  stopAll() {
    this.intervals.forEach((interval) => clearInterval(interval));
    this.intervals.clear();
  }

  getTimers() {
    return Array.from(this.timers.values());
  }

  displayAllTimers() {
    const timers = this.getTimers();
    
    console.log('\n╔════════════════════════════════════════════════════╗');
    console.log('║      RAILWAY COUNTDOWN TIMER - ĐANG CHẠY          ║');
    console.log('╠════════════════════════════════════════════════════╣');
    
    if (timers.length === 0) {
      console.log('║ Không có bộ đếm nào đang chạy                      ║');
    } else {
      timers.forEach((timer) => {
        const status = timer.isRunning ? '▶️ ' : '⏸️ ';
        const remaining = formatTime(timer.remaining);
        const displayText = `${status} ${timer.title.padEnd(20)} ${remaining}`;
        console.log(`║ ${displayText.padEnd(52)} ║`);
      });
    }
    
    console.log('╠════════════════════════════════════════════════════╣');
    console.log('║ Bấm Ctrl+C để dừng ứng dụng                        ║');
    console.log('╚════════════════════════════════════════════════════╝\n');
  }
}

export default CountdownManager;
