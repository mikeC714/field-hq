import { Redis } from "ioredis";

export const redis = new Redis({
    port: Number(process.env.REDIS_PORT),
    host: process.env.REDIS_HOST,
    connectTimeout: 2000,
    commandTimeout: 4000,
    retryStrategy: (times:number) => times > 5 ? null : Math.min(times * 100, 2000),
    lazyConnect: true,
    password: process.env.REDIS_PASS,
    connectionName: "cache",
    noDelay: true,
});

