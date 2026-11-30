const router = require('express').Router();
const products = require('../controllers/productController');

router.get('/', products.list);
router.get('/:id', products.getOne);
router.post('/', products.create);
router.patch('/:id', products.update);
router.delete('/:id', products.remove);

module.exports = router;
