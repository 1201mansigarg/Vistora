import jwt from "jsonwebtoken";
import UserModel from "../models/userModel.js";

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      console.log("Token received in middleware:", token);

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("Decoded token:", decoded);

      const user = await UserModel.findById(decoded.id).select("-password");
      if (!user) {
        console.log("User not found for token");
        return res.status(401).json({ message: "User not authenticated" });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error("Token verification failed:", error.message);
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    console.log("No token found in authorization header");
    return res.status(401).json({ message: "Please login first" });
  }
};

export default protect;
