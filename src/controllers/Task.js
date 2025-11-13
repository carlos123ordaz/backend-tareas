const Task = require("../models/Task");

const createTask = async (req, res) => {
    try {
        const { userId, nombre, areaId, color, withPause, } = req.body;
        const existe = await Task.findOne({ nombre, areaId });
        if (existe) {
            return res.status(404).send({ error: 'La tarea ya existe' });
        }
        const task = new Task({
            userId,
            nombre,
            areaId,
            withPause,
            color: color || '#607D8B'
        });

        await task.save();
        return res.status(201).json({ msg: 'Tarea creada', task });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al crear tarea' });
    }
};

const getTasksByArea = async (req, res) => {
    try {
        const { areaId } = req.params;
        const tasks = await Task.find({ activa: true, areaId }).sort({ createdAt: -1 });
        return res.status(200).json(tasks);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al obtener tareas' });
    }
};

const updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        const task = await Task.findByIdAndUpdate(id, updates, { new: true });
        return res.status(200).json({ msg: 'Tarea actualizada', task });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al actualizar tarea' });
    }
};

const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;
        await Task.findByIdAndUpdate(id, { activa: false });
        return res.status(200).json({ msg: 'Tarea desactivada' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al desactivar tarea' });
    }
};

module.exports = {
    createTask,
    getTasksByArea,
    updateTask,
    deleteTask
};