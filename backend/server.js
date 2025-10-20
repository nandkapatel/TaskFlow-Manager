const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000; // Keep internal port as 5000

// CORS configuration - updated with new ports
app.use(cors({
    origin: ['http://localhost:8080', 'http://frontend:80'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true
}));

app.use(express.json());

// In-memory storage
let tasks = [];
let currentId = 1;

// Demo tasks
tasks = [
    {
        _id: currentId++,
        title: 'Complete project presentation',
        description: 'Prepare slides and demo for the final project',
        priority: 'high',
        completed: false,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        _id: currentId++,
        title: 'Study for exams',
        description: 'Review chapters 5-8 for upcoming tests',
        priority: 'high',
        completed: true,
        status: 'completed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    }
];

// Health check
app.get('/api/health', (req, res) => {
    console.log('✅ Health check received');
    res.json({
        status: 'OK',
        message: 'TaskFlow Manager API is running in Docker',
        timestamp: new Date().toISOString(),
        totalTasks: tasks.length
    });
});

// Get all tasks
app.get('/api/tasks', (req, res) => {
    console.log('📥 GET /api/tasks - Returning', tasks.length, 'tasks');
    res.json({
        success: true,
        data: tasks,
        count: tasks.length
    });
});

// Create task
app.post('/api/tasks', (req, res) => {
    try {
        console.log('📥 POST /api/tasks - Received:', req.body);
        
        const { title, description, priority } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                error: 'Title is required'
            });
        }

        const newTask = {
            _id: currentId++,
            title: title.trim(),
            description: (description || '').trim(),
            priority: priority || 'medium',
            completed: false,
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        tasks.push(newTask);
        
        console.log('✅ Task created successfully - ID:', newTask._id);
        
        res.status(201).json({
            success: true,
            data: newTask,
            message: 'Task created successfully'
        });
    } catch (error) {
        console.error('❌ Error creating task:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create task'
        });
    }
});

// Update task
app.put('/api/tasks/:id', (req, res) => {
    try {
        const taskId = parseInt(req.params.id);
        const taskIndex = tasks.findIndex(t => t._id === taskId);
        
        if (taskIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Task not found'
            });
        }
        
        const { title, description, priority, completed } = req.body;
        
        tasks[taskIndex] = {
            ...tasks[taskIndex],
            ...(title && { title: title.trim() }),
            ...(description !== undefined && { description: description.trim() }),
            ...(priority && { priority }),
            ...(completed !== undefined && { completed }),
            updatedAt: new Date().toISOString()
        };
        
        console.log('✅ Task updated successfully - ID:', taskId);
        
        res.json({
            success: true,
            data: tasks[taskIndex],
            message: 'Task updated successfully'
        });
    } catch (error) {
        console.error('❌ Error updating task:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update task'
        });
    }
});

// Delete task
app.delete('/api/tasks/:id', (req, res) => {
    try {
        const taskId = parseInt(req.params.id);
        const taskIndex = tasks.findIndex(t => t._id === taskId);
        
        if (taskIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Task not found'
            });
        }
        
        tasks.splice(taskIndex, 1);
        
        console.log('✅ Task deleted successfully - ID:', taskId);
        
        res.json({
            success: true,
            message: 'Task deleted successfully'
        });
    } catch (error) {
        console.error('❌ Error deleting task:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete task'
        });
    }
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: '🚀 TaskFlow Manager API is running!',
        version: '1.0.0',
        endpoints: {
            health: 'GET /api/health',
            getTasks: 'GET /api/tasks',
            createTask: 'POST /api/tasks',
            updateTask: 'PUT /api/tasks/:id',
            deleteTask: 'DELETE /api/tasks/:id'
        }
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log('🚀 ========================================');
    console.log('🚀 TaskFlow Backend Started in Docker!');
    console.log('🚀 ========================================');
    console.log(`✅ Server running on: 0.0.0.0:${PORT}`);
    console.log('🚀 ========================================');
});