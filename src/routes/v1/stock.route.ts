import express from 'express';
import validate from '../../middlewares/validate.middleware';
import stockValidation from '../../validations/stock.validation';
import stockController from '../../controllers/stock.controller';
import auth from '../../middlewares/auth.middleware';

const router = express.Router();

router.post('/analyze', auth, validate(stockValidation.analyze), stockController.analyze);

export default router;
