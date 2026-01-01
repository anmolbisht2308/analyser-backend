import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../utils/catchAsync';
import stockService from '../services/stock.service';

const analyze = catchAsync(async (req: Request, res: Response) => {
    const { symbols } = req.body;
    const stream = await stockService.analyzeStocks(symbols);

    res.setHeader('Content-Type', 'application/json');
    stream.pipe(res);

    stream.on('error', (error: any) => {
        console.error('Stream error:', error);
        res.end();
    });
});

export default {
    analyze,
};
