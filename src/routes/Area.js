const express = require('express');
const { getAllAreas } = require('../controllers/Area');
const router = express.Router();

router.get('/', getAllAreas);


module.exports = router;