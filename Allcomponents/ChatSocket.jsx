import React, { useEffect } from "react";
import { View, Text } from "react-native";
import { w3cwebsocket as W3CWebSocket } from "websocket";

// ✅ Final STOMP WebSocket Test Component
const TestSocket = () => {
  useEffect(() => {
    // const WS_URL = "wss://43af82641e74.ngrok-free.app/api/sunduk-service/ws";
    const receiverId = "9285253980"; // 👈 replace with dynamic receiverId
    const senderId = "8269527774";   // 👈 replace with logged-in user ID

    console.log("🌐 Connecting to:", WS_URL);
    const socket = new W3CWebSocket(WS_URL);
    socket.binaryType = "arraybuffer";

    socket.onopen = () => {
      console.log("✅ WebSocket opened — sending STOMP CONNECT...");

      // ✅ Properly formatted STOMP CONNECT frame
      const connectFrame =
        "CONNECT\naccept-version:1.2\nhost:43af82641e74.ngrok-free.app\nlogin:" +
        senderId +
        "\nheart-beat:10000,10000\n\n\0";

      const encoder = new TextEncoder();
      socket.send(encoder.encode(connectFrame));

      console.log("📨 STOMP CONNECT frame sent (encoded)!");
    };

    socket.onmessage = (msg) => {
      let data;
      if (msg.data instanceof ArrayBuffer) {
        data = new TextDecoder("utf-8").decode(msg.data);
      } else {
        data = msg.data;
      }

      console.log("📩 Raw Message:", data);

      // ✅ When STOMP CONNECTED is received
      if (data.startsWith("CONNECTED")) {
        console.log("🎉 STOMP CONNECTED — subscribing to /queue/" + receiverId);

        // Subscribe to personal queue
        const subscribeFrame =
          "SUBSCRIBE\nid:sub-0\ndestination:/queue/" +
          receiverId +
          "\nack:auto\n\n\0";
        socket.send(new TextEncoder().encode(subscribeFrame));
        console.log("🟢 Subscribed to /queue/" + receiverId);

        // Send a test message
        const message = {
          senderId,
          receiverId,
          content: "Hello from React Native STOMP!",
        };

        const sendFrame =
          "SEND\ndestination:/app/chat/sendMessage\ncontent-type:application/json\n\n" +
          JSON.stringify(message) +
          "\0";

        socket.send(new TextEncoder().encode(sendFrame));
        console.log("💬 Sent test message:", message);
      }

      // ✅ Handle incoming STOMP MESSAGE
      else if (data.startsWith("MESSAGE")) {
        console.log("💌 STOMP MESSAGE received:", data);
      }

      // ❌ Handle error frames
      else if (data.startsWith("ERROR")) {
        console.error("🚨 STOMP ERROR:", data);
      }
    };

    socket.onerror = (err) => {
      console.error("🔥 WebSocket error:", err.message || err);
    };

    socket.onclose = (e) => {
      console.warn("🔴 WebSocket closed:", e.code, e.reason);
    };

    return () => {
      if (socket.readyState === 1) socket.close();
    };
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ color: "black" }}>Testing STOMP WebSocket connection…</Text>
    </View>
  );
};

export default TestSocket;
