const express = require('express');
const {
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
    getAllActiveEntries,
    getTeamActivity,
    getUserActivity
} = require('../controllers/TimeEntry');
const router = express.Router();

router.post('/start', startEntry);
router.post('/resume/:id', resumeEntry);
router.post('/pause', pauseEntry);
router.post('/complete/:id', completeEntry);
router.post('/:id/description', addDescription);
router.put('/:id/description', updateDescription);
router.delete('/:id/description', deleteDescription);
router.get('/active/:userId', getActiveEntry);
router.get('/user/:userId/date/:fecha', getEntriesByDate);
router.get('/user/:userId/range/:fechaInicio/:fechaFin', getEntriesByRange);
router.delete('/:id', deleteEntry);
router.get('/team/active/area/:areaId', getAllActiveEntries);
router.get('/team/date/:fecha/area/:areaId', getTeamActivity);
router.get('/team/user/:userId/range/:fechaInicio/:fechaFin', getUserActivity);

module.exports = router;