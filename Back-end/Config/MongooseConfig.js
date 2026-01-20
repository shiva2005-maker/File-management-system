const mongoose = require('mongoose');
require('dotenv').config();
mongoose.connect(process.env.DB_URL)
.then((res)=>{
    console.log('Connected to MongoDB');
}).catch((err)=>{
    console.log('Error connecting to MongoDB', err);
});

module.exports = mongoose;