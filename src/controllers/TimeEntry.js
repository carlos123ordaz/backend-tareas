const TimeEntry = require("../models/TimeEntry");
const Task = require("../models/Task");

const startEntry = async (req, res) => {
    try {
        const { userId, taskId, areaId, fecha, descripcion } = req.body;

        const task = await Task.findById(taskId);
        if (!task) {
            return res.status(404).json({ error: 'Tarea no encontrada' });
        }
        const entradaActiva = await TimeEntry.findOne({
            userId,
            estado: 'activo'
        });

        if (entradaActiva) {
            return res.status(400).json({
                error: 'Ya tienes una tarea activa',
                entradaActiva
            });
        }
        let entry = await TimeEntry.findOne({
            userId,
            taskId,
            fecha,
            estado: { $in: ['pausado', 'activo'] }
        });

        const ahora = new Date();

        if (entry) {
            entry.segmentos.push({ inicio: ahora });
            entry.estado = 'activo';
            if (descripcion && descripcion.trim()) {
                entry.descripciones.push({
                    texto: descripcion,
                    timestamp: ahora
                });
            }
        } else {
            const descripciones = [];
            if (descripcion && descripcion.trim()) {
                descripciones.push({
                    texto: descripcion,
                    timestamp: ahora
                });
            }
            entry = new TimeEntry({
                userId,
                taskId,
                areaId,
                tarea: task.nombre,
                color: task.color,
                withPause: task.withPause,
                descripciones,
                fecha,
                segmentos: [{ inicio: ahora }],
                estado: 'activo'
            });
        }

        await entry.save();

        return res.status(200).json({ msg: 'Timer iniciado', entry });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al iniciar timer' });
    }
};

const addDescription = async (req, res) => {
    try {
        const { id } = req.params;
        const { descripcion } = req.body;

        if (!descripcion || !descripcion.trim()) {
            return res.status(400).json({ error: 'La descripción no puede estar vacía' });
        }

        const entry = await TimeEntry.findById(id);

        if (!entry) {
            return res.status(404).json({ error: 'Entrada no encontrada' });
        }

        entry.descripciones.push({
            texto: descripcion,
            timestamp: new Date()
        });

        await entry.save();

        return res.status(200).json({ msg: 'Descripción agregada', entry });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al agregar descripción' });
    }
};

const updateDescription = async (req, res) => {
    try {
        const { id } = req.params;
        const { descripcionIndex, nuevoTexto } = req.body;

        if (!nuevoTexto || !nuevoTexto.trim()) {
            return res.status(400).json({ error: 'La descripción no puede estar vacía' });
        }

        const entry = await TimeEntry.findById(id);

        if (!entry) {
            return res.status(404).json({ error: 'Entrada no encontrada' });
        }

        if (descripcionIndex < 0 || descripcionIndex >= entry.descripciones.length) {
            return res.status(400).json({ error: 'Índice de descripción inválido' });
        }

        entry.descripciones[descripcionIndex].texto = nuevoTexto;
        await entry.save();

        return res.status(200).json({ msg: 'Descripción actualizada', entry });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al actualizar descripción' });
    }
};

const deleteDescription = async (req, res) => {
    try {
        const { id } = req.params;
        const { descripcionIndex } = req.body;

        const entry = await TimeEntry.findById(id);

        if (!entry) {
            return res.status(404).json({ error: 'Entrada no encontrada' });
        }

        if (descripcionIndex < 0 || descripcionIndex >= entry.descripciones.length) {
            return res.status(400).json({ error: 'Índice de descripción inválido' });
        }

        entry.descripciones.splice(descripcionIndex, 1);
        await entry.save();

        return res.status(200).json({ msg: 'Descripción eliminada', entry });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al eliminar descripción' });
    }
};

const resumeEntry = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.body;
        const entradaActiva = await TimeEntry.findOne({
            userId,
            estado: 'activo'
        });

        if (entradaActiva) {
            return res.status(400).json({
                error: 'Ya tienes una tarea activa',
                entradaActiva
            });
        }
        const entry = await TimeEntry.findById(id);

        if (!entry) {
            return res.status(404).json({ error: 'Entrada no encontrada' });
        }

        if (entry.estado === 'completado') {
            return res.status(400).json({ error: 'No se puede reanudar una tarea completada' });
        }

        const ahora = new Date();
        entry.segmentos.push({ inicio: ahora });
        entry.estado = 'activo';

        await entry.save();
        return res.status(200).json({ msg: 'Timer reanudado', entry });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al reanudar timer' });
    }
};

const pauseEntry = async (req, res) => {
    try {
        const { userId } = req.body;
        const entry = await TimeEntry.findOne({ userId, estado: 'activo' });

        if (!entry) {
            return res.status(404).json({ error: 'No hay timer activo' });
        }

        const ahora = new Date();
        const ultimoSegmento = entry.segmentos[entry.segmentos.length - 1];
        ultimoSegmento.fin = ahora;
        let duracionTotal = 0;
        entry.segmentos.forEach(seg => {
            if (seg.fin) {
                duracionTotal += Math.floor((new Date(seg.fin) - new Date(seg.inicio)) / 1000);
            }
        });
        entry.duracionTotal = duracionTotal;
        entry.estado = 'pausado';
        await entry.save();
        return res.status(200).json({ msg: 'Timer pausado', entry });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al pausar timer' });
    }
};

const completeEntry = async (req, res) => {
    try {
        const { id } = req.params;
        const entry = await TimeEntry.findById(id);
        const ahora = new Date();
        const ultimoSegmento = entry.segmentos[entry.segmentos.length - 1];
        ultimoSegmento.fin = ahora;
        let duracionTotal = 0;
        entry.segmentos.forEach(seg => {
            if (seg.fin) {
                duracionTotal += Math.floor((new Date(seg.fin) - new Date(seg.inicio)) / 1000);
            }
        });
        entry.duracionTotal = duracionTotal;
        entry.estado = 'completado';

        await entry.save();
        return res.status(200).json({ msg: 'Entrada completada', entry });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al completar entrada' });
    }
};

const getActiveEntry = async (req, res) => {
    try {
        const { userId } = req.params;
        const entry = await TimeEntry.findOne({ userId, estado: 'activo' });
        return res.status(200).json(entry);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al obtener entrada activa' });
    }
};

const getEntriesByDate = async (req, res) => {
    try {
        const { userId, fecha } = req.params;
        const entries = await TimeEntry.find({
            userId,
            fecha
        }).sort({ updatedAt: -1 });

        return res.status(200).json(entries);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al obtener entradas' });
    }
};

const getEntriesByRange = async (req, res) => {
    try {
        const { userId, fechaInicio, fechaFin } = req.params;
        const entries = await TimeEntry.find({
            userId,
            fecha: { $gte: fechaInicio, $lte: fechaFin }
        }).sort({ fecha: -1, updatedAt: -1 });
        return res.status(200).json(entries);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al obtener entradas' });
    }
};

const deleteEntry = async (req, res) => {
    try {
        const { id } = req.params;
        await TimeEntry.findByIdAndDelete(id);
        return res.status(200).json({ msg: 'Entrada eliminada' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al eliminar entrada' });
    }
};

const getAllActiveEntries = async (req, res) => {
    try {

        const { areaId } = req.params;
        const entries = await TimeEntry.find({
            estado: 'activo',
            areaId
        })
            .populate('userId', 'username email')
            .populate('taskId', 'nombre color')
            .sort({ updatedAt: -1 });

        return res.status(200).json(entries);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al obtener entradas activas' });
    }
};

const getTeamActivity = async (req, res) => {
    try {
        const { fecha, areaId } = req.params;
        const entries = await TimeEntry.find({ fecha, areaId })
            .populate('userId', 'username email')
            .populate('taskId', 'nombre color')
            .sort({ userId: 1, updatedAt: -1 });
        const actividadPorUsuario = {};

        entries.forEach(entry => {
            const userId = entry.userId._id.toString();

            if (!actividadPorUsuario[userId]) {
                actividadPorUsuario[userId] = {
                    usuario: entry.userId.username,
                    email: entry.userId.email,
                    entradas: [],
                    tiempoTotal: 0,
                    tareasUnicas: new Set()
                };
            }

            actividadPorUsuario[userId].entradas.push(entry);
            actividadPorUsuario[userId].tiempoTotal += entry.duracionTotal;
            actividadPorUsuario[userId].tareasUnicas.add(entry.taskId._id.toString());
        });

        // Convertir a array y agregar conteo de tareas
        const resultado = Object.values(actividadPorUsuario).map(user => ({
            ...user,
            cantidadTareas: user.tareasUnicas.size,
            tareasUnicas: undefined // Remover el Set
        }));

        return res.status(200).json(resultado);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al obtener actividad del equipo' });
    }
};

const getUserActivity = async (req, res) => {
    try {
        const { userId, fechaInicio, fechaFin } = req.params;

        const entries = await TimeEntry.find({
            userId,
            fecha: { $gte: fechaInicio, $lte: fechaFin }
        })
            .populate('taskId', 'nombre color')
            .sort({ fecha: -1, updatedAt: -1 });

        // Calcular estadísticas
        const estadisticas = {
            totalEntradas: entries.length,
            tiempoTotal: entries.reduce((sum, e) => sum + e.duracionTotal, 0),
            tareasUnicas: new Set(entries.map(e => e.taskId._id.toString())).size,
            entradasCompletadas: entries.filter(e => e.estado === 'completado').length,
            entradasActivas: entries.filter(e => e.estado === 'activo').length,
            entradasPausadas: entries.filter(e => e.estado === 'pausado').length
        };

        return res.status(200).json({
            entries,
            estadisticas
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al obtener actividad del usuario' });
    }
};

module.exports = {
    startEntry,
    resumeEntry,
    pauseEntry,
    completeEntry,
    getActiveEntry,
    getEntriesByDate,
    getEntriesByRange,
    deleteEntry,
    addDescription,
    updateDescription,
    deleteDescription,
    getAllActiveEntries,      // Nueva
    getTeamActivity,          // Nueva
    getUserActivity
};