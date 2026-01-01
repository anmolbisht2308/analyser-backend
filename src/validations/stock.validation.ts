import { z } from 'zod';

const analyze = z.object({
    body: z.object({
        symbols: z.array(z.string().min(1)).min(2, 'Provide at least two stocks to compare'),
    }),
});

export default {
    analyze,
};
