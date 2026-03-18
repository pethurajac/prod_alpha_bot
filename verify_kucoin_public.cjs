const WebSocket = require('ws');

// Try connecting directly to the public endpoint without token
const ws = new WebSocket("wss://ws-api-spot.kucoin.com/");

ws.on('open', function open() {
  console.log('Connected to KuCoin Public WS');
  // Subscribe to a ticker channel
  const msg = JSON.stringify({
    id: 1545910660739,
    type: "subscribe",
    topic: "/market/ticker:BTC-USDT",
    privateChannel: false,
    response: true
  });
  console.log('Sending:', msg);
  ws.send(msg);
});

ws.on('message', function incoming(data) {
  console.log('Received:', data.toString());
  // Close after receiving a message
  // ws.close(); 
});

ws.on('error', (err) => {
  console.error('WebSocket Error:', err.message);
});

ws.on('close', (code, reason) => {
  console.log(`Connection Closed. Code: ${code}, Reason: ${reason}`);
});
