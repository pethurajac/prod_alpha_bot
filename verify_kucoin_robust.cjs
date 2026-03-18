const WebSocket = require('ws');
const axios = require('axios');

async function getWsToken() {
    try {
        // Try direct call for the script (assumes running in Node environment)
        const res = await axios.post('https://api.kucoin.com/api/v1/bullet-public');
        return res.data.data;
    } catch (e) {
        console.error('Failed to get KuCoin token:', e.message);
        throw e;
    }
}

async function connectKucoin() {
    console.log('Fetching KuCoin WS token...');
    const bullet = await getWsToken();
    const endpoint = bullet.instanceServers[0].endpoint;
    const token = bullet.token;
    const pingInterval = bullet.instanceServers[0].pingInterval;

    console.log(`Connecting to ${endpoint}...`);
    const ws = new WebSocket(`${endpoint}?token=${token}`);

    let pingTimer;

    ws.on('open', () => {
        console.log('✅ Connected to KuCoin WebSocket');

        // Start pinging
        pingTimer = setInterval(() => {
            console.log('📤 Sending ping...');
            ws.send(JSON.stringify({ id: Date.now(), type: "ping" }));
        }, pingInterval);

        // Subscribe to ticker
        const subMsg = JSON.stringify({
            id: Date.now(),
            type: "subscribe",
            topic: "/market/ticker:BTC-USDT",
            privateChannel: false,
            response: true
        });
        console.log('📤 Subscribing to BTC-USDT ticker...');
        ws.send(subMsg);
    });

    ws.on('message', (data) => {
        const msg = JSON.parse(data.toString());
        if (msg.type === 'pong') {
            console.log('📥 Received pong');
        } else if (msg.type === 'message') {
            console.log('📥 Received message:', msg.topic, msg.data?.price);
        } else {
            console.log('📥 Received:', msg);
        }
    });

    ws.on('error', (err) => console.error('❌ WS Error:', err.message));
    
    ws.on('close', () => {
        console.log('❌ Disconnected');
        clearInterval(pingTimer);
    });

    // Close after 30 seconds for verification
    setTimeout(() => {
        console.log('Closing connection after verification...');
        ws.close();
        process.exit(0);
    }, 30000);
}

connectKucoin().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
