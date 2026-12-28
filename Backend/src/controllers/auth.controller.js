import { redis } from "../config/redis.js";
import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";

const generateToken = (userId) => {
	const accessToken = jwt.sign({ userId }, process.env.ACCESS_TOKEN_SECRET, {
		expiresIn: "15m",
	});
	const refreshToken = jwt.sign({ userId }, process.env.REFRESH_TOKEN_SECRET, {
		expiresIn: "7d",
	});
	return {
		accessToken,
		refreshToken,
	};
};

const storeRefreshToken = async (userId, refreshToken) => {
	await redis.set(
		`refresh_token:${userId}`,
		refreshToken,
		"EX",
		7 * 24 * 60 * 60
	); // 7 days
};

const cookieOptions = {
	httpOnly: true,
	secure: process.env.NODE_ENV === "production",
	sameSite: "strict",
};

const setCookies = (res, accessToken, refreshToken) => {
	res.cookie("accessToken", accessToken, {
		...cookieOptions,
		maxAge: 15 * 60 * 1000, // 15 minutes
	});

	res.cookie("refreshToken", refreshToken, {
		...cookieOptions,
		maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
	});
};

export const signup = async (req, res) => {
	try {
		const { email, password, name } = req.body;

		if (!name || !email || !password) {
			return res.status(400).json({
				message: "Name, email, and password are required",
			});
		}

		const userExists = await userModel.findOne({ email });

		if (userExists) {
			return res.status(400).json({
				message: "User already exists!",
			});
		}

		const user = await userModel.create({
			name,
			email,
			password,
		});

		const { accessToken, refreshToken } = generateToken(user._id);
		await storeRefreshToken(user._id, refreshToken);

		setCookies(res, accessToken, refreshToken);

		return res.status(201).json({
			_id: user._id,
			name: user.name,
			email: user.email,
			role: user.role,
		});
	} catch (error) {
		console.log("Error in signup controller", error.message);
		if (error.name === "ValidationError") {
			return res.status(400).json({ message: error.message });
		}
		return res.status(500).json({ message: error.message });
	}
};

export const login = async (req, res) => {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({
				message: "Email and password are required",
			});
		}

		const user = await userModel.findOne({ email });

		if (user && (await user.comparePassword(password))) {
			const { accessToken, refreshToken } = generateToken(user._id);
			await storeRefreshToken(user._id, refreshToken);
			setCookies(res, accessToken, refreshToken);

			return res.json({
				_id: user._id,
				name: user.name,
				email: user.email,
				role: user.role,
			});
		}

		return res.status(400).json({ message: "Invalid credentials" });
	} catch (error) {
		console.log("Error in login controller", error.message);
		return res.status(500).json({ message: error.message });
	}
};

export const logout = async (req, res) => {
	try {
		const refreshToken = req.cookies.refreshToken;
		if (refreshToken) {
			try {
				const decoded = jwt.verify(
					refreshToken,
					process.env.REFRESH_TOKEN_SECRET
				);
				await redis.del(`refresh_token:${decoded.userId}`);
			} catch (err) {
				if (
					err.name !== "TokenExpiredError" &&
					err.name !== "JsonWebTokenError" &&
					err.name !== "NotBeforeError"
				) {
					throw err;
				}
			}
		}

		res.clearCookie("accessToken", cookieOptions);
		res.clearCookie("refreshToken", cookieOptions);
		return res.status(200).json({ message: "Logout successful" });
	} catch (error) {
		console.log("Error in logout controller", error.message);
		return res.status(500).json({ message: error.message });
	}
};

export const refreshToken = async (req, res) => {
	try {
		const token = req.cookies.refreshToken;
		if (!token) {
			return res.status(401).json({ message: "No refresh token" });
		}

		const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
		const storedToken = await redis.get(`refresh_token:${decoded.userId}`);

		if (storedToken !== token) {
			return res.status(401).json({ message: "Invalid refresh token" });
		}

		const accessToken = jwt.sign(
			{ userId: decoded.userId },
			process.env.ACCESS_TOKEN_SECRET,
			{ expiresIn: "15m" }
		);

		res.cookie("accessToken", accessToken, {
			...cookieOptions,
			maxAge: 15 * 60 * 1000,
		});

		return res.json({ message: "Refresh token successful" });
	} catch (error) {
		if (
			error.name === "TokenExpiredError" ||
			error.name === "JsonWebTokenError" ||
			error.name === "NotBeforeError"
		) {
			return res.status(401).json({ message: "Invalid or expired refresh token" });
		}
		console.log("Error in refresh token controller", error.message);
		return res.status(500).json({ message: error.message });
	}
};

export const getProfile = async (req, res) => {
	try {
		return res.json(req.user);
	} catch (error) {
		console.log("Error in profile controller", error.message);
		return res.status(500).json({ message: error.message });
	}
};
