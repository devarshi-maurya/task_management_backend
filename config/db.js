const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully");
  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    process.exit(1);
  }
  console.log("new line added");
  console.log("new second line added with ( conflict example) extra text called conflict.");
  console.log("new second line added with extra text but here is the point"); 
  console.log("new line added");
    console.log("line 2");
    console.log("line 4");  
};

module.exports = connectDB;
