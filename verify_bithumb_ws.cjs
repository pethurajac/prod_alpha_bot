const WebSocket = require('ws');

const ws = new WebSocket("wss://pubwss.bithumb.com/pub/ws");

ws.on('open', function open() {
  console.log('Connected');
  const msg = JSON.stringify({
    type: "ticker",
    symbols: ["BTC_KRW"],
    tickTypes: ["24H"]
  });
  console.log('Sending:', msg);
  ws.send(msg);
});

ws.on('message', function incoming(data) {
  console.log('Received:', data.toString());
  // Close after receiving a ticker message
  try {
     const parsed = JSON.parse(data);
     if (parsed.type === 'ticker') {
         console.log('Ticker content:', parsed.content);
         ws.close();
     }
  } catch(e) {}
});

ws.on('error', console.error);
