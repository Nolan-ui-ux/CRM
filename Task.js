const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  // Information about the task
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  
  // Task status
  status: {
    type: String,
    enum: ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'DEFERRED', 'CANCELLED'],
    default: 'NOT_STARTED'
  },
  
  // Task priority
  priority: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
    default: 'MEDIUM'
  },
  
  // Task dates
  dueDate: {
    type: Date,
    required: true
  },
  startDate: Date,
  completedDate: Date,
  
  // Associations
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lead: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead'
  },
  
  // Task type
  type: {
    type: String,
    enum: ['CALL', 'EMAIL', 'MEETING', 'FOLLOW_UP', 'PROPOSAL', 'DOCUMENT', 'OTHER'],
    default: 'FOLLOW_UP'
  },
  
  // Reminders
  reminder: {
    enabled: {
      type: Boolean,
      default: false
    },
    time: Date,
    sent: {
      type: Boolean,
      default: false
    }
  },
  
  // Recurrence
  recurrence: {
    isRecurring: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['DAILY', 'WEEKLY', 'BI_WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY', 'CUSTOM'],
    },
    interval: {
      type: Number,
      default: 1
    },
    endDate: Date,
    endAfterOccurrences: Number,
    daysOfWeek: [Number] // 0 = Sunday, 1 = Monday, etc.
  },
  
  // Task progress
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  
  // Related task or parent task
  relatedTasks: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task'
  }],
  parentTask: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task'
  },
  
  // Attachments
  attachments: [{
    name: String,
    fileUrl: String,
    fileType: String,
    fileSize: Number,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Notes and comments
  notes: [{
    text: String,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Outcome
  outcome: {
    result: {
      type: String,
      enum: ['SUCCESSFUL', 'PARTIAL', 'FAILED', 'PENDING', 'NOT_APPLICABLE']
    },
    notes: String
  },
  
  // Custom fields
  customFields: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  
  // Metadata
  isImportant: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Time tracking
  timeTracking: {
    estimatedHours: Number,
    actualHours: Number,
    timeEntries: [{
      startTime: Date,
      endTime: Date,
      duration: Number, // in minutes
      notes: String,
      createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    }]
  }
}, { timestamps: true });

// Virtuals
TaskSchema.virtual('isOverdue').get(function() {
  return this.status !== 'COMPLETED' && this.dueDate < new Date();
});

TaskSchema.virtual('daysToDue').get(function() {
  if (this.dueDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(this.dueDate);
    due.setHours(0, 0, 0, 0);
    
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }
  return null;
});

// Methods
TaskSchema.methods.complete = function(userId, outcomeData = {}) {
  this.status = 'COMPLETED';
  this.completedDate = new Date();
  this.progress = 100;
  this.updatedBy = userId;
  
  if (outcomeData.result) {
    this.outcome = {
      result: outcomeData.result,
      notes: outcomeData.notes || ''
    };
  }
  
  return this.save();
};

TaskSchema.methods.addTimeEntry = function(startTime, endTime, notes, userId) {
  if (!this.timeTracking) {
    this.timeTracking = {
      timeEntries: []
    };
  }
  
  const duration = Math.round((new Date(endTime) - new Date(startTime)) / (1000 * 60));
  
  this.timeTracking.timeEntries.push({
    startTime,
    endTime,
    duration,
    notes,
    createdBy: userId
  });
  
  // Update actual hours
  let totalMinutes = 0;
  this.timeTracking.timeEntries.forEach(entry => {
    totalMinutes += entry.duration;
  });
  
  this.timeTracking.actualHours = Math.round((totalMinutes / 60) * 100) / 100;
  this.updatedBy = userId;
  
  return this.save();
};

TaskSchema.methods.addNote = function(text, userId) {
  if (!this.notes) {
    this.notes = [];
  }
  
  this.notes.push({
    text,
    createdBy: userId,
    createdAt: new Date()
  });
  
  this.updatedBy = userId;
  
  return this.save();
};

TaskSchema.methods.updateProgress = function(progressValue, userId) {
  if (progressValue >= 0 && progressValue <= 100) {
    this.progress = progressValue;
    
    // Auto-update status based on progress
    if (progressValue === 0) {
      this.status = 'NOT_STARTED';
    } else if (progressValue === 100) {
      this.status = 'COMPLETED';
      this.completedDate = new Date();
    } else {
      this.status = 'IN_PROGRESS';
    }
    
    this.updatedBy = userId;
    return this.save();
  } else {
    throw new Error('Progress value must be between 0 and 100');
  }
};

// Middleware: generate next recurring task
TaskSchema.post('save', async function(doc) {
  // Only create recurring task if:
  // 1. This task is completed
  // 2. It has recurrence settings
  // 3. It's not past the end date/occurrences
  if (doc.status === 'COMPLETED' && 
      doc.recurrence && 
      doc.recurrence.isRecurring) {
    
    // Check if we should create another occurrence
    let shouldCreateNext = true;
    
    // Check end date
    if (doc.recurrence.endDate && new Date() > new Date(doc.recurrence.endDate)) {
      shouldCreateNext = false;
    }
    
    // TODO: Implement logic to check endAfterOccurrences
    // This would require tracking occurrence count
    
    if (shouldCreateNext) {
      try {
        // Calculate next due date based on frequency
        let nextDueDate = new Date(doc.dueDate);
        
        switch(doc.recurrence.frequency) {
          case 'DAILY':
            nextDueDate.setDate(nextDueDate.getDate() + (1 * doc.recurrence.interval));
            break;
          case 'WEEKLY':
            nextDueDate.setDate(nextDueDate.getDate() + (7 * doc.recurrence.interval));
            break;
          case 'BI_WEEKLY':
            nextDueDate.setDate(nextDueDate.getDate() + (14 * doc.recurrence.interval));
            break;
          case 'MONTHLY':
            nextDueDate.setMonth(nextDueDate.getMonth() + (1 * doc.recurrence.interval));
            break;
          case 'QUARTERLY':
            nextDueDate.setMonth(nextDueDate.getMonth() + (3 * doc.recurrence.interval));
            break;
          case 'YEARLY':
            nextDueDate.setFullYear(nextDueDate.getFullYear() + (1 * doc.recurrence.interval));
            break;
          // case 'CUSTOM' would require more complex logic
        }
        
        // Create new task as a clone of this one
        const Task = mongoose.model('Task');
        const newTask = new Task({
          title: doc.title,
          description: doc.description,
          status: 'NOT_STARTED',
          priority: doc.priority,
          dueDate: nextDueDate,
          assignedTo: doc.assignedTo,
          lead: doc.lead,
          type: doc.type,
          reminder: {
            enabled: doc.reminder.enabled,
            time: doc.reminder.time ? new Date(nextDueDate.getTime() - (doc.dueDate - doc.reminder.time)) : null,
            sent: false
          },
          recurrence: doc.recurrence,
          customFields: doc.customFields,
          tags: doc.tags,
          createdBy: doc.createdBy,
          parentTask: doc._id,
          timeTracking: {
            estimatedHours: doc.timeTracking ? doc.timeTracking.estimatedHours : null
          }
        });
        
        await newTask.save();
      } catch (error) {
        console.error('Error creating recurring task:', error);
      }
    }
  }
});

// Indexes for performance
TaskSchema.index({ status: 1 });
TaskSchema.index({ dueDate: 1 });
TaskSchema.index({ assignedTo: 1 });
TaskSchema.index({ lead: 1 });
TaskSchema.index({ createdAt: -1 });
TaskSchema.index({ 'reminder.time': 1 });
TaskSchema.index({ isImportant: 1 });
TaskSchema.index({ priority: 1 });

module.exports = mongoose.model('Task', TaskSchema); 