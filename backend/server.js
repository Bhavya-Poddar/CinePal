const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cors = require("cors");
const postRoutes = require("./routes/postRoutes");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/AuthRoute'))
app.use('/api/match', require('./routes/MatchingRoutes'))
app.use('/api/points', require('./routes/Points'))
app.use("/api/posts", postRoutes);
app.get("/",(req,res)=>{
    res.json({message:"Welcome to the backend of Cinepal"})
})

mongoose.connect(process.env.MONGO_URI)
.then(()=>{console.log("connected to MongoDB")})
.catch((err)=>{console.log(err)});

const PORT= process.env.PORT || 5000;
app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
})