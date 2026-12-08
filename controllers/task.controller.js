const Task = require("../models/task.model");

// CREATE TASK
exports.createTask = async (req, res) => {
  try {
    const { title, description, priority, status } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: "Task title is required",
      });
    }

    const validPriorities = ["low", "medium", "high"];
    const validStatuses = [
      "pending",
      "in-progress",
      "completed",
    ];

    if (priority && !validPriorities.includes(priority)) {
      return res.status(400).json({
        message: "Invalid priority",
      });
    }

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid status",
      });
    }

    const task = await Task.create({
      title,
      description,
      priority: priority || "medium",
      status: status || "pending",
      user: req.user._id,
    });

    res.status(201).json({
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET ALL TASKS + FILTER
exports.getTasks = async (req, res) => {
  try {
    const { status, priority, search } = req.query;

    const filter = {
      user: req.user._id,
    };

    const validStatuses = [
      "pending",
      "in-progress",
      "completed",
    ];

    const validPriorities = [
      "low",
      "medium",
      "high",
    ];

    if (status && status !== "all") {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid status filter",
        });
      }

      filter.status = status;
    }

    if (priority && priority !== "all") {
      if (!validPriorities.includes(priority)) {
        return res.status(400).json({
          message: "Invalid priority filter",
        });
      }

      filter.priority = priority;
    }

    if (search && search.trim()) {
      filter.title = {
        $regex: search.trim(),
        $options: "i",
      };
    }

    const tasks = await Task.find(filter).sort({
      createdAt: -1,
    });

    res.status(200).json({
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// GET SINGLE TASK
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.status(200).json({ task });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE TASK
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "priority",
      "status",
    ];

    for (const field of Object.keys(req.body)) {
      if (!allowedFields.includes(field)) {
        return res.status(400).json({
          message: `Invalid field: ${field}`,
        });
      }
    }

    const { title, description, priority, status } = req.body;

    if (title !== undefined && !title.trim()) {
      return res.status(400).json({
        message: "Task title cannot be empty",
      });
    }

    if (
      priority !== undefined &&
      !["low", "medium", "high"].includes(priority)
    ) {
      return res.status(400).json({
        message: "Invalid priority",
      });
    }

    if (
      status !== undefined &&
      !["pending", "in-progress", "completed"].includes(status)
    ) {
      return res.status(400).json({
        message: "Invalid status",
      });
    }

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description;
    if (priority !== undefined) task.priority = priority;
    if (status !== undefined) task.status = status;

    await task.save();

    res.status(200).json({
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// DELETE TASK
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.status(200).json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// TASK STATISTICS
exports.getTaskStats = async (req, res) => {
  try {
    const stats = await Task.aggregate([
      {
        $match: {
          user: req.user._id,
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const result = {
      total: 0,
      pending: 0,
      "in-progress": 0,
      completed: 0,
    };

    stats.forEach((item) => {
      result[item._id] = item.count;
      result.total += item.count;
    });

    res.status(200).json({ stats: result });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
