const User = require("../models/user.model");

const createAUser = async (userData) => {
  const user = new User(userData);
  await user.save();
  return user;
};

const findUserByMail = async (email) => {
  const user = await User.findOne({ email });
  return user;
};

const findUserByUserId = async (userId) => {
  const user = await User.findById(userId);

  user.password = undefined;
  return user;
};

module.exports = {
  createAUser,
  findUserByMail,
  findUserByUserId,
};
