const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const app = express();

const route = require("./middleware");
const { addUser, findUser, getRoomUsers, removeUser } = require("./users");

app.use(cors({ origin: "*" }));
app.use(route);
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  socket.on("join", ({ name, room }) => {
    socket.join(room);
    const { user, isExists } = addUser({ name, room, socketId: socket.id });
    const userMessage = isExists
      ? `${user.name} ты снова присоединил(-ась)ся`
      : `${user.name} привет! Добро пожаловать на канал "${room}"`;
    // Только этому пользователю
    socket.emit("message", {
      data: { user: { name: "Администрация" }, message: userMessage },
    });
    // Всем остальным в комнате
    socket.broadcast.to(user.room).emit("message", {
      data: {
        user: { name: "Администрация" },
        message: `${user.name} присоединил(-ась)ся`,
      },
    });
    io.to(user.room).emit("room", {
      data: { users: getRoomUsers(user.room) },
    });
  });

  socket.on("sendMessage", ({ message, params }) => {
    const user = findUser(params);
    if (user) {
      io.to(user.room).emit("message", { data: { user, message } });
    }
  });
  socket.on("leftRoom", ({ params }) => {
    const user = removeUser(params);
    if (user) {
      const { room, name } = user;
      io.to(user.room).emit("message", {
        data: {
          user: { name: "Администрация" },
          message: `${name} покинул(-a) канал`,
        },
      });
      io.to(room).emit("room", {
        data: { users: getRoomUsers(room) },
      });
    }
  });

  socket.on("removeUser", ({ target, ownerParams }) => {
    // Находим владельца
    const owner = findUser(ownerParams);
    if (!owner?.owner) {
      socket.emit("message", {
        data: { user: { name: "Администрация" }, message: "У вас нет прав" },
      });
      return;
    }

    // Удаляем целевого пользователя
    const removedUser = removeUser(target);
    if (removedUser) {
      io.to(removedUser.room).emit("message", {
        data: {
          user: { name: "Администрация" },
          message: `${removedUser.name} был(а) удален(а) владельцем`,
        },
      });
      io.to(removedUser.room).emit("room", {
        data: { users: getRoomUsers(removedUser.room) },
      });

      io.to(target.socketId).emit("kicked");
    }
  });

  // Исправленный disconnect
  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

server.listen(5000, () => console.log("console is runnig"));
