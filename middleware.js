const express = require("express");
const { getRoomUsers } = require("./users");
const router = express.Router();

router.get("/room/:id", (req, res) => {
  const { id } = req.params;
  const users = getRoomUsers(id);
  res.json(users);
});

module.exports = router;
