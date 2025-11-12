const express = require('express');
const {
    createTask,
    updateTask,
    deleteTask,
    getTasksByArea
} = require('../controllers/Task');
const router = express.Router();

router.post('/create', createTask);
router.get('/area/:areaId', getTasksByArea);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;