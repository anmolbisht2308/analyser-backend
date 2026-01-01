import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../utils/catchAsync';
import stockService from '../services/stock.service';

const analyze = catchAsync(async (req: Request, res: Response) => {
    const { symbols } = req.body;
    const result = await stockService.analyzeStocks(symbols);
    res.status(httpStatus.OK).send(result);
});

export default {
    analyze,
};
