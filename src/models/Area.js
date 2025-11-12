const { Schema, model } = require('mongoose');

const AreaSchema = Schema({
    name: String,
    active: { type: Boolean, default: true }
}, {
    timestamps: true
})

module.exports = model('area', AreaSchema)