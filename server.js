require("dotenv").config();

const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const cookieParser = require("cookie-parser");

const app = express();

app.use(express.json());
app.use(cookieParser());


// Mock Database


const users = [];
const refreshTokens = [];

// Creating sample users with hashed passwords
async function createUsers() {
  users.push(
    {
      id: 1,
      email: "noor@webassig.com",
      password: await bcrypt.hash("noor123", 10),
      role: "Admin"
    },
    {
      id: 2,
      email: "ayza@webassig.com",
      password: await bcrypt.hash("ayza123", 10),
      role: "Premium_User"
    },
    {
      id: 3,
      email: "irha@webassig.com",
      password: await bcrypt.hash("irha123", 10),
      role: "Free_User"
    }
  );
}

createUsers();

// Token Functions

function makeAccessToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_TIME
    }
  );
}

function makeRefreshToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_TIME
    }
  );
}

// Home Route

app.get("/", (req, res) => {
  res.json({
    message: "AI-Genius Basic JWT Auth API is running"
  });
});

// Login Route
// POST /api/auth/login

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  const user = users.find((singleUser) => singleUser.email === email);

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password"
    });
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.password);

  if (!isPasswordCorrect) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password"
    });
  }

  const accessToken = makeAccessToken(user);
  const refreshToken = makeRefreshToken(user);

  refreshTokens.push(refreshToken);

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    sameSite: "strict",
    secure: false
  });

  res.json({
    success: true,
    message: "Login successful",
    accessToken: accessToken,
    user: {
      id: user.id,
      email: user.email,
      role: user.role
    }
  });
});

// Refresh Token Route
// POST /api/auth/refresh

app.post("/api/auth/refresh", (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      message: "Refresh token missing"
    });
  }

  if (!refreshTokens.includes(refreshToken)) {
    return res.status(403).json({
      success: false,
      message: "Refresh token is not allowed"
    });
  }

  try {
    const userData = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    const newAccessToken = makeAccessToken(userData);

    res.json({
      success: true,
      message: "New access token created",
      accessToken: newAccessToken
    });
  } catch (error) {
    res.status(403).json({
      success: false,
      message: "Invalid or expired refresh token"
    });
  }
});

// Auth Middleware

function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: "Authorization header missing"
    });
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access token missing"
    });
  }

  try {
    const userData = jwt.verify(token, process.env.JWT_SECRET);

    req.user = userData;

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired access token"
    });
  }
}

// Role-Based Access Middleware

function restrictTo(...roles) {
  return function (req, res, next) {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to access this route"
      });
    }

    next();
  };
}

// Mock AI Routes

// All logged-in users can access this
app.get("/api/ai/free-model", protect, (req, res) => {
  res.json({
    success: true,
    message: "Free AI model accessed successfully",
    allowedFor: "Admin, Premium_User, Free_User",
    currentUser: req.user
  });
});

// Only Premium_User and Admin can access this
app.post(
  "/api/ai/premium-model",
  protect,
  restrictTo("Premium_User", "Admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Premium AI model accessed successfully",
      allowedFor: "Premium_User and Admin",
      currentUser: req.user
    });
  }
);

// Only Admin can access this
app.delete(
  "/api/ai/purge-cache",
  protect,
  restrictTo("Admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Cache purged successfully",
      allowedFor: "Admin only",
      currentUser: req.user
    });
  }
);

// Start Server


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});