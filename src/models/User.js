const { Schema, model } = require('mongoose');

const UserSchema = Schema({
    name: String,
    lname: String,
    area: {
        type: Schema.Types.ObjectId,
        ref: 'area',
        require: true
    },
    username: String,
    password: String,
    esLider: Boolean,
    active: { type: Boolean, default: true }
}, {
    timestamps: true
})

module.exports = model('user', UserSchema)