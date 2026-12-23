const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    author: { type: String, trim: true, default: "Anonymous" },
  },
  { timestamps: true }
);

const activitySchema = new mongoose.Schema(
  {
    message: { type: String, required: true, trim: true },
    actor: { type: String, trim: true, default: "You" },
  },
  { timestamps: true }
);

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["todo", "in-progress", "done"],
      default: "todo",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    assignee: {
      type: String,
      trim: true,
      default: "Unassigned",
    },
    dueDate: {
      type: Date,
      default: null,
    },
    labels: {
      type: [{ type: String, trim: true, maxlength: 32 }],
      default: [],
      validate: {
        validator: (labels) =>
          labels.length <= 8 &&
          labels.every((label) => typeof label === "string" && label.length > 0) &&
          new Set(labels.map((label) => label.toLowerCase())).size === labels.length,
        message: "Use up to 8 unique labels",
      },
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    comments: [commentSchema],
    activityLog: {
      type: [activitySchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);
