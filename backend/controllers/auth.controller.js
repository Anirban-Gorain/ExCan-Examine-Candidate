const {
  createAUser,
  findUserByMail,
  findUserByUserId,
} = require("../services/user.services");
const { hashPassword, comparePassword } = require("../config/hashing.password");
const { getTokenUsingUserID } = require("../config/jwt.auth");

// Controller for user registration

const registerController = async (req, res) => {
  try {
    const { userName, email, password } = req.body;

    console.log("Registration data:", req.body);

    // Check if user already exists
    const existingUser = await findUserByMail(email);
    if (existingUser) {
      return res.status(400).json({
        message: "Account already exists with this email. Please login.",
      });
    }

    // Hash the password
    const hashedPassword = await hashPassword(password);

    // Create new user
    const newUser = await createAUser({
      userName,
      email,
      password: hashedPassword,
    });

    // Generate JWT token
    const token = await getTokenUsingUserID(newUser._id);

    // Send response with token
    res.status(201).json({
      message: "Registration successful!",
      user: {
        id: newUser._id,
        name: newUser.userName,
        email: newUser.email,
      },
      token,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Server error during registration." });
  }
};

// Controller for user login

const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user exists

    const existingUser = await findUserByMail(email);

    if (!existingUser) {
      return res
        .status(404)
        .json({ message: "User not found. Please register first." });
    }

    // Verify password

    const isPasswordValid = await comparePassword(
      password,
      existingUser.password
    );

    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    // Generate JWT token

    const token = await getTokenUsingUserID(existingUser._id);

    // Send response with token

    res.status(200).json({
      message: "Login successful!",
      user: {
        id: existingUser._id,
        name: existingUser.name,
        email: existingUser.email,
      },
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login." });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const user = await findUserByUserId(req.user.id);
    console.log("Current user ID:", req.user.id); // Log the user ID

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  registerController,
  loginController,
  getCurrentUser,
};
