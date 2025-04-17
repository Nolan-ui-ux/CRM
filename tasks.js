const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { isAuthenticated } = require('../middleware/auth');

// Get all tasks with optional filtering
router.get('/', isAuthenticated, async (req, res) => {
  try {
    const {
      status,
      priority,
      assignedTo,
      lead,
      dueStart,
      dueEnd,
      type,
      isImportant,
      isOverdue,
      search
    } = req.query;
    
    let query = {};
    
    // Apply filters if they exist
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    if (lead) query.lead = lead;
    if (type) query.type = type;
    if (isImportant === 'true') query.isImportant = true;
    
    // Date range query
    if (dueStart || dueEnd) {
      query.dueDate = {};
      if (dueStart) query.dueDate.$gte = new Date(dueStart);
      if (dueEnd) query.dueDate.$lte = new Date(dueEnd);
    }
    
    // Overdue tasks
    if (isOverdue === 'true') {
      query.status = { $ne: 'COMPLETED' };
      query.dueDate = { $lt: new Date() };
    }
    
    // Text search
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'notes.text': { $regex: search, $options: 'i' } }
      ];
    }
    
    // Get tasks with pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    // Sort options
    const sortField = req.query.sortField || 'dueDate';
    const sortOrder = req.query.sortOrder === 'desc' ? -1 : 1;
    const sort = { [sortField]: sortOrder };
    
    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email')
      .populate('lead', 'name email')
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limit);
    
    // Get total count for pagination
    const total = await Task.countDocuments(query);
    
    res.json({
      tasks,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Error fetching tasks:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get task by ID
router.get('/:id', isAuthenticated, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('lead', 'name email company')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .populate('relatedTasks', 'title status dueDate')
      .populate('parentTask', 'title status dueDate');
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    res.json(task);
  } catch (err) {
    console.error('Error fetching task:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new task
router.post('/', isAuthenticated, async (req, res) => {
  try {
    const newTask = new Task({
      ...req.body,
      createdBy: req.user.id,
      assignedTo: req.body.assignedTo || req.user.id
    });
    
    const task = await newTask.save();
    
    res.status(201).json(task);
  } catch (err) {
    console.error('Error creating task:', err.message);
    
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: errors.join(', ') });
    }
    
    res.status(500).json({ message: 'Server error' });
  }
});

// Update task
router.put('/:id', isAuthenticated, async (req, res) => {
  try {
    const taskId = req.params.id;
    const updates = {
      ...req.body,
      updatedBy: req.user.id
    };
    
    // Find and update the task
    const task = await Task.findByIdAndUpdate(
      taskId,
      updates,
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name email')
      .populate('lead', 'name email company');
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    res.json(task);
  } catch (err) {
    console.error('Error updating task:', err.message);
    
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: errors.join(', ') });
    }
    
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete task
router.delete('/:id', isAuthenticated, async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    console.error('Error deleting task:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Complete task
router.post('/:id/complete', isAuthenticated, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    await task.complete(req.user.id, req.body);
    
    const updatedTask = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('lead', 'name email company');
    
    res.json(updatedTask);
  } catch (err) {
    console.error('Error completing task:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add note to task
router.post('/:id/notes', isAuthenticated, async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text) {
      return res.status(400).json({ message: 'Note text is required' });
    }
    
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    await task.addNote(text, req.user.id);
    
    const updatedTask = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('notes.createdBy', 'name email');
    
    res.json(updatedTask);
  } catch (err) {
    console.error('Error adding note to task:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update task progress
router.post('/:id/progress', isAuthenticated, async (req, res) => {
  try {
    const { progress } = req.body;
    
    if (progress === undefined || progress < 0 || progress > 100) {
      return res.status(400).json({ message: 'Progress must be a number between 0 and 100' });
    }
    
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    await task.updateProgress(progress, req.user.id);
    
    const updatedTask = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('lead', 'name email company');
    
    res.json(updatedTask);
  } catch (err) {
    console.error('Error updating task progress:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add time entry to task
router.post('/:id/time-entries', isAuthenticated, async (req, res) => {
  try {
    const { startTime, endTime, notes } = req.body;
    
    if (!startTime || !endTime) {
      return res.status(400).json({ message: 'Start time and end time are required' });
    }
    
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    await task.addTimeEntry(startTime, endTime, notes || '', req.user.id);
    
    const updatedTask = await Task.findById(req.params.id);
    
    res.json(updatedTask);
  } catch (err) {
    console.error('Error adding time entry to task:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get tasks due today for the logged-in user
router.get('/due/today', isAuthenticated, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const tasks = await Task.find({
      assignedTo: req.user.id,
      status: { $ne: 'COMPLETED' },
      dueDate: {
        $gte: today,
        $lt: tomorrow
      }
    }).populate('lead', 'name email company');
    
    res.json(tasks);
  } catch (err) {
    console.error('Error fetching today\'s tasks:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get overdue tasks for the logged-in user
router.get('/due/overdue', isAuthenticated, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tasks = await Task.find({
      assignedTo: req.user.id,
      status: { $ne: 'COMPLETED' },
      dueDate: { $lt: today }
    }).populate('lead', 'name email company');
    
    res.json(tasks);
  } catch (err) {
    console.error('Error fetching overdue tasks:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get tasks by lead ID
router.get('/lead/:leadId', isAuthenticated, async (req, res) => {
  try {
    const tasks = await Task.find({
      lead: req.params.leadId
    })
    .sort({ dueDate: 1 })
    .populate('assignedTo', 'name email');
    
    res.json(tasks);
  } catch (err) {
    console.error('Error fetching lead tasks:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 