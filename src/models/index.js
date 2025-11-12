const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('Conectado a MongoDB exitosamente');
    })
    .catch((error) => {
        console.error('Error al conectar a MongoDB:', error);
    });


module.exports = mongoose;