import Redis from "ioredis";
import "dotenv/config";

export const redis = new Redis(
	process.env.REDIS_URL || process.env.UPSTASH_REDIS_URL,
	{
		lazyConnect: true,
	}
);

redis.on("error", (error) => {
	console.error("Redis error:", error.message);
});
