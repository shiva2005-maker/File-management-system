const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  file: {
    type: String,
  },
  originalname:{
    type: String,
  },
  mimetype: {
    type: String,
  },
  filetype: {
    type: String,
  },
  size:Number,
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model('File', fileSchema);