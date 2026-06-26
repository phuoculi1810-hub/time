import express from 'express';
import WebSocket, { WebSocketServer } from 'ws';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import CountdownManager from './lib/CountdownManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Create countdown manager
const manager = new CountdownManager();

// Keep track of connected clients
const clients = new Set();

// Create HTTP server
const server = app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
  console.log(`📱 WebSocket sẵn sàng tại ws://localhost:${PORT}`);
});

// Create WebSocket server
const wss = new WebSocketServer({ server });

// Broadcast updates to all connected clients
function broadcastUpdate() {
  const timers = manager.getTimers();
  const message = JSON.stringify({
    type: 'timers_update',
    data: timers.map(t => ({
      id: t.id,
      title: t.title,
      remaining: t.remaining,
      duration: t.duration,
      isRunning: t.isRunning
    }))
  });

  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// WebSocket connection handler
wss.on('connection', (ws) => {
  console.log('✅ Client kết nối');
  clients.add(ws);

  // Send initial state
  broadcastUpdate();

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      handleWebSocketMessage(data, ws);
    } catch (error) {
      ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
    }
  });

  ws.on('close', () => {
    console.log('❌ Client ngắt kết nối');
    clients.delete(ws);
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

function handleWebSocketMessage(data, ws) {
  const { action, id, title, timeStr } = data;

  try {
    switch (action) {
      case 'add_timer':
        const newId = manager.addTimer(title, timeStr);
        console.log(`✅ Thêm timer: ${title} - ${timeStr}ms`);
        
        // Setup update interval for this specific timer
        setupTimerUpdates();
        broadcastUpdate();
        
        ws.send(JSON.stringify({
          type: 'timer_added',
          id: newId,
          title
        }));
        break;

      case 'pause_timer':
        manager.pauseTimer(id);
        console.log(`⏸️  Dừng timer: ${id}`);
        broadcastUpdate();
        break;

      case 'remove_timer':
        manager.removeTimer(id);
        console.log(`🗑️  Xóa timer: ${id}`);
        broadcastUpdate();
        break;

      case 'get_timers':
        const timers = manager.getTimers();
        ws.send(JSON.stringify({
          type: 'timers_list',
          data: timers
        }));
        break;

      default:
        ws.send(JSON.stringify({ type: 'error', message: 'Unknown action' }));
    }
  } catch (error) {
    console.error('Error handling message:', error);
    ws.send(JSON.stringify({ type: 'error', message: error.message }));
  }
}

// Setup timer updates
let updateInterval = null;

function setupTimerUpdates() {
  if (updateInterval) return;

  updateInterval = setInterval(() => {
    const timers = manager.getTimers();
    const hasRunning = timers.some(t => t.isRunning);

    if (hasRunning) {
      broadcastUpdate();
    } else if (timers.length === 0) {
      clearInterval(updateInterval);
      updateInterval = null;
    }
  }, 500);
}

// REST API Endpoints

// Get all timers
app.get('/api/timers', (req, res) => {
  const timers = manager.getTimers();
  res.json({
    success: true,
    data: timers
  });
});

// Create new timer
app.post('/api/timers', (req, res) => {
  try {
    const { title, milliseconds } = req.body;

    if (!title || !milliseconds) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu title hoặc milliseconds'
      });
    }

    const id = manager.addTimer(title, milliseconds);
    console.log(`✅ API: Thêm timer ${title}`);
    setupTimerUpdates();
    broadcastUpdate();

    res.json({
      success: true,
      id,
      message: `Đã thêm ${title}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Pause/Resume timer
app.put('/api/timers/:id/pause', (req, res) => {
  try {
    manager.pauseTimer(req.params.id);
    broadcastUpdate();
    res.json({
      success: true,
      message: 'Đã dừng/tiếp tục timer'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Delete timer
app.delete('/api/timers/:id', (req, res) => {
  try {
    manager.removeTimer(req.params.id);
    broadcastUpdate();
    res.json({
      success: true,
      message: 'Đã xóa timer'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timers: manager.getTimers().length,
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Railway Countdown Timer API',
    version: '1.0.0',
    endpoints: {
      'GET /health': 'Health check',
      'GET /api/timers': 'Lấy tất cả timers',
      'POST /api/timers': 'Tạo timer mới',
      'PUT /api/timers/:id/pause': 'Dừng/tiếp tục timer',
      'DELETE /api/timers/:id': 'Xóa timer'
    }
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  manager.stopAll();
  server.close();
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  manager.stopAll();
  server.close();
});
