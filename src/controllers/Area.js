const Area = require("../models/Area");

const getAllAreas = async (req, res) => {
    try {
        const response = await Area.find({});
        return res.status(200).json(response);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error interno' });
    }
};


module.exports = {
    getAllAreas
}