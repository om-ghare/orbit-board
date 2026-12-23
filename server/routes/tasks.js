const express = require("express");
const router = express.Router();
const Task = require("../models/Task");

// get all tasks for a project
router.get("/:projectId", async (req, res, next) => {
  try {
    const tasks = await Task.find({ projectId: req.params.projectId }).sort({
      createdAt: -1,
    });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

// create a task
router.post("/", async (req, res, next) => {
  try {
    const task = await Task.create(req.body);
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

// update a task (status, priority, details, etc.)
router.put("/:id", async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json(task);
  } catch (err) {
    next(err);
  }
});

// delete a task
router.delete("/:id", async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({ message: "Task deleted" });
  } catch (err) {
    next(err);
  }
});

// add a comment to a task
router.post("/:id/comments", async (req, res, next) => {
  try {
    const { text, author } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Comment text is required" });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    task.comments.push({ text, author });
    await task.save();

    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
