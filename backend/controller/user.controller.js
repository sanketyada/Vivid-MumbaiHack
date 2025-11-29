const registerUser = (req, res) => {
  const { fullName } = req.body;

  return res.status(200).json({
    message: "Fullname fetched successfully",
    fullName,
  });
};

export { registerUser };
