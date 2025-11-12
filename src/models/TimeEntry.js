const { Schema, model } = require('mongoose');
const SegmentoSchema = Schema({
    inicio: {
        type: Date,
        required: true
    },
    fin: {
        type: Date
    }
}, { _id: false });

const DescripcionSchema = Schema({
    texto: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, { _id: false });

const TimeEntrySchema = Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    taskId: {
        type: Schema.Types.ObjectId,
        ref: 'task',
        required: true
    },
    tarea: {
        type: String,
        required: true
    },
    withPause: {
        type: Boolean,
        default: true
    },
    descripciones: [DescripcionSchema],
    color: {
        type: String,
        default: '#607D8B'
    },
    areaId: {
        type: Schema.Types.ObjectId,
        ref: 'area',
        require: true
    },
    fecha: {
        type: String,
        required: true
    },
    segmentos: [SegmentoSchema],
    duracionTotal: {
        type: Number,
        default: 0
    },
    ultimoHeartbeat: {
        type: Date,
        default: Date.now
    },
    estado: {
        type: String,
        enum: ['activo', 'pausado', 'completado'],
        default: 'pausado'
    }
}, {
    timestamps: true
});

TimeEntrySchema.index({ userId: 1, fecha: 1 });
TimeEntrySchema.index({ userId: 1, taskId: 1, fecha: 1, estado: 1 });

module.exports = model('timeentry', TimeEntrySchema);

