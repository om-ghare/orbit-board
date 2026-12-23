const express = require("express");
const router = express.Router();
const Task = require("../models/Task");

const TASK_FIELDS = [
  "title",
  "description",
  "status",
  "priority",
  "assignee",
  "dueDate",
  "labels",
];
const STATUS_LABELS = {
  todo: "To do",
  "in-progress": "In progress",
  done: "Done",
};

function hasField(object, field) {
  return Object.prototype.hasOwnProperty.call(object, field);
}

function pickFields(source, fields) {
  return fields.reduce((result, field) => {
    if (hasField(source, field)) result[field] = source[field];
    return result;
  }, {});
}

function valuesMatch(field, previous, current) {
  if (field === "labels") {
    return JSON.stringify(previous || []) === JSON.stringify(current || []);
  }
  if (field === "dueDate") {
    return (previous?.getTime() ?? null) === (current?.getTime() ?? null);
  }
  return previous === current;
}

function activityMessage(field, value) {
  if (field === "status") return `Status changed to ${STATUS_LABELS[value] || value}`;
  if (field === "priority") return `Priority changed to ${value}`;
  if (field === "assignee") return `Assignee changed to ${value || "Unassigned"}`;
  if (field === "dueDate") return value ? "Due date updated" : "Due date removed";
  if (field === "labels") return "Labels updated";
  if (field === "title") return "Title updated";
  return "Description updated";
}

// Get all tasks for a project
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

// Create a task
router.post("/", async (req, res, next) => {
  try {
    const body = req.body || {};
    const unsupportedFields = Object.keys(body).filter(
      (field) => !TASK_FIELDS.includes(field) && field !== "projectId"
    );
    if (unsupportedFields.length) {
      return res.status(400).json({ error: `Unsupported task field: ${unsupportedFields[0]}` });
    }

    const task = await Task.create({
      ...pickFields(body, TASK_FIELDS),
      projectId: body.projectId,
      activityLog: [{ message: "Task created", actor: "You" }],
    });
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

// Update editable task fields and record what changed
router.put("/:id", async (req, res, next) => {
  try {
    const body = req.body || {};
    const unsupportedFields = Object.keys(body).filter(
      (field) => !TASK_FIELDS.includes(field)
    );
    if (unsupportedFields.length) {
      return res.status(400).json({ error: `Unsupported task field: ${unsupportedFields[0]}` });
    }

    const fieldsToUpdate = TASK_FIELDS.filter((field) => hasField(body, field));
    if (!fieldsToUpdate.length) {
      return res.status(400).json({ error: "Provide at least one editable task field" });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    if (!task.activityLog) task.activityLog = [];
    for (const field of fieldsToUpdate) {
      const previousValue = field === "labels"
        ? [...task.labels]
        : task.get(field);
      task.set(field, body[field]);
      const currentValue = task.get(field);

      if (!valuesMatch(field, previousValue, currentValue)) {
        task.activityLog.push({
          message: activityMessage(field, body[field]),
          actor: "You",
        });
      }
    }

    await task.save();
    res.json(task);
  } catch (err) {
    next(err);
  }
});

// Delete a task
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

// Add a comment to a task
router.post("/:id/comments", async (req, res, next) => {
  try {
    const { text, author } = req.body || {};

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Comment text is required" });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    if (!task.activityLog) task.activityLog = [];
    task.comments.push({ text: text.trim(), author });
    task.activityLog.push({
      message: "Comment added",
      actor: typeof author === "string" && author.trim() ? author.trim() : "You",
    });
    await task.save();

    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
