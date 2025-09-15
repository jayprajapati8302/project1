// backend/server.js
require("dotenv").config();
const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const cors = require("cors");
const morgan = require("morgan");
const helmet = require("helmet");
const { Server } = require("socket.io");

const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.FRONTEND_URL || "*" },
});

app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

// make io reachable in routes/controllers
app.set("io", io);

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// socket connection handling (rooms optional)
io.on("connection", (socket) => {
  console.log("socket connected", socket.id);
  socket.on("joinBoard", (boardId) => {
    socket.join(boardId || "global");
  });
  socket.on("leaveBoard", (boardId) => {
    socket.leave(boardId || "global");
  });
  socket.on("disconnect", () => {
    console.log("socket disconnected", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => server.listen(PORT, () => console.log(`Server running ${PORT}`)))
  .catch((err) => console.error(err));
