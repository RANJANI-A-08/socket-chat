
import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "https://socket-chat-public.vercel.app",
        methods: ["GET", "POST"]
    }
});

app.use(express.static("public"));

// All registered users are stored in memory
// Key = username in lowercase
// Value = username, socketId, online status
const users = new Map();

function sendUsersList() {
    const userList = Array.from(users.values()).map((user) => ({
        username: user.username,
        online: user.online,
        socketId: user.socketId
    }));

    io.emit("users-list", userList);
}

// Register or add a user
function registerUser(username, socket) {
    if (typeof username !== "string" || !username.trim()) {
        socket.emit("error-message", "Please enter a valid username");
        return;
    }

    username = username.trim();

    const userKey = username.toLowerCase();
    const existingUser = users.get(userKey);

    // Do not allow another active connection with same username
    if (existingUser && existingUser.online) {
        socket.emit("error-message", "This username is already online");
        return;
    }

    // Add new user or reconnect an offline user
    users.set(userKey, {
        username: username,
        socketId: socket.id,
        online: true
    });

    socket.username = username;
    socket.usernameKey = userKey;

    console.log(username + " registered");
    console.log("Socket ID:", socket.id);

    socket.emit("registered", {
        username: username,
        socketId: socket.id
    });

    io.emit("notification", username + " is now online");

    sendUsersList();
}

io.on("connection", (socket) => {
    console.log("New connection:", socket.id);

    // Register user
    socket.on("register-user", (username) => {
        registerUser(username, socket);
    });

    // Add user (same registration process)
    socket.on("add-user", (username) => {
        registerUser(username, socket);
    });

    // Delete only the currently connected user's account
    socket.on("delete-user", () => {
        if (!socket.usernameKey) {
            socket.emit("error-message", "Register first");
            return;
        }

        const user = users.get(socket.usernameKey);

        if (user && user.socketId === socket.id) {
            users.delete(socket.usernameKey);

            console.log(socket.username + " deleted");

            socket.emit("user-deleted", "Your account was deleted");

            io.emit(
                "notification",
                socket.username + " was deleted"
            );

            sendUsersList();
        }

        socket.username = null;
        socket.usernameKey = null;
    });

    // Send a private message to one selected user
    socket.on("send-message", ({ receiver, message }) => {
        if (!socket.usernameKey) {
            socket.emit("error-message", "Register first");
            return;
        }

        if (
            typeof receiver !== "string" ||
            typeof message !== "string" ||
            !receiver.trim() ||
            !message.trim()
        ) {
            socket.emit("error-message", "Enter receiver and message");
            return;
        }

        const receiverKey = receiver.trim().toLowerCase();
        const receiverUser = users.get(receiverKey);

        if (!receiverUser || !receiverUser.online) {
            socket.emit("error-message", "Receiver is offline or not registered");
            return;
        }

        const chatMessage = {
            from: socket.username,
            to: receiverUser.username,
            message: message.trim(),
            date: new Date().toLocaleDateString("en-IN"),
            time: new Date().toLocaleTimeString("en-IN")
        };

        // Only the receiver gets this event
        io.to(receiverUser.socketId).emit(
            "receive-message",
            chatMessage
        );

        // Sender gets a copy to display their sent message
        socket.emit("message-sent", chatMessage);

        console.log(
            socket.username + " sent a private message to " +
            receiverUser.username
        );
    });

    // When browser closes or disconnects
    socket.on("disconnect", () => {
        if (!socket.usernameKey) {
            return;
        }

        const user = users.get(socket.usernameKey);

        // Make sure an older connection cannot mark a newer one offline
        if (user && user.socketId === socket.id) {
            user.online = false;
            user.socketId = null;

            console.log(socket.username + " is offline");

            io.emit(
                "notification",
                socket.username + " went offline"
            );

            sendUsersList();
        }
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});