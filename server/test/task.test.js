const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Task = require("../models/Task");

function createTask(overrides = {}) {
  return new Task({
    title: "Test task",
    projectId: new mongoose.Types.ObjectId(),
    ...overrides,
  });
}

test("accepts due dates, labels, and activity history", async () => {
  const task = createTask({
    dueDate: "2026-12-24",
    labels: ["Design", "Urgent"],
    activityLog: [{ message: "Task created" }],
  });

  await assert.doesNotReject(task.validate());
  assert.equal(task.dueDate.toISOString().slice(0, 10), "2026-12-24");
  assert.deepEqual(Array.from(task.labels), ["Design", "Urgent"]);
  assert.equal(task.activityLog[0].message, "Task created");
});

test("rejects duplicate labels regardless of case", async () => {
  const task = createTask({ labels: ["Urgent", "urgent"] });

  await assert.rejects(task.validate(), (error) => {
    assert.equal(error.name, "ValidationError");
    assert.ok(error.errors.labels);
    return true;
  });
});

test("limits tasks to eight labels", async () => {
  const task = createTask({
    labels: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine"],
  });

  await assert.rejects(task.validate(), (error) => {
    assert.equal(error.name, "ValidationError");
    assert.ok(error.errors.labels);
    return true;
  });
});
