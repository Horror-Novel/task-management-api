const Task = require("../models/task.model");

let taskCache = {
  data: null,
  timestamp: null,
};

exports.createTask = async (req, res) => {
  try {
    const task = await Task.create({
      ...req.body,
      userId: req.user.id,
    });

    // Clear cache
    taskCache.data = null;
    taskCache.timestamp = null;

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.getTasks = async (req, res) => {
  try {
    const now = Date.now();

    // Return cache if valid
    if (
      taskCache.data &&
      now - taskCache.timestamp < 60000
    ) {
      return res.json({
        source: "cache",
        tasks: taskCache.data,
      });
    }

    const tasks = await Task.find({
      userId: req.user.id,
    });

    // Save to cache
    taskCache.data = tasks;
    taskCache.timestamp = now;

    res.json({
      source: "database",
      tasks,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    // Clear cache
    taskCache.data = null;
    taskCache.timestamp = null;

    res.json(task);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);

    // Clear cache
    taskCache.data = null;
    taskCache.timestamp = null;

    res.json({
      message: "Task deleted",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};