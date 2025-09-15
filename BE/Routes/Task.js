const express = require("express");
const router = express.Router();
const auth = require("../Controllers/authController");
const Task = require("../Models/Task");

router.get("/", auth, async (req, res) => {
  const tasks = await Task.find()
    .populate("owner", "username email")
    .sort({ createdAt: -1 });
  res.json(tasks);
});

router.post("/", auth, async (req, res) => {
  const { title, description, status, priority, dueDate, boardId } = req.body;
  const task = new Task({
    title,
    description,
    status,
    priority,
    dueDate,
    owner: req.user.id,
  });
  await task.save();
  const io = req.app.get("io");
  io.to(boardId || "global").emit("task-created", task);
  res.json(task);
});

router.patch("/:id", auth, async (req, res) => {
  const { id } = req.params;
  const update = req.body;
  const task = await Task.findById(id);
  if (!task) return res.status(404).json({ msg: "Task not found" });
  if (task.owner.toString() !== req.user.id)
    return res.status(403).json({ msg: "Not authorized" });
  Object.assign(task, update);
  await task.save();
  req.app
    .get("io")
    .to(req.body.boardId || "global")
    .emit("task-updated", task);
  res.json(task);
});

router.delete("/:id", auth, async (req, res) => {
  const { id } = req.params;
  const task = await Task.findById(id);
  if (!task) return res.status(404).json({ msg: "Task not found" });
  if (task.owner.toString() !== req.user.id)
    return res.status(403).json({ msg: "Not authorized" });
  await task.remove();
  req.app
    .get("io")
    .to(req.body.boardId || "global")
    .emit("task-deleted", { id });
  res.json({ msg: "Deleted" });
});

module.exports = router;
