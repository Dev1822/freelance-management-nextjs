const express = require('express');
const router = express.Router();
const {
  getDeliverables,
  getDeliverableById,
  createDeliverable,
  updateDeliverable,
  deleteDeliverable,
} = require('../controllers/deliverableController');

router.get('/', getDeliverables);
router.post('/', createDeliverable);
router.get('/:id', getDeliverableById);
router.put('/:id', updateDeliverable);
router.delete('/:id', deleteDeliverable);

module.exports = router;
