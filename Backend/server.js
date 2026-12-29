import "dotenv/config";
import app from "./src/app/app.js";
import { connectDB } from "./src/config/db.js";

const PORT = process.env.PORT || 8080;

const startServer = async () => {
	try {
		await connectDB();
		app.listen(PORT, () => {
			console.log(`Server is running on PORT http://localhost:${PORT}`);
		});
	} catch (error) {
		console.error("Failed to start server:", error.message);
		process.exit(1);
	}
};

startServer();
