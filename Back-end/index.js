const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('./Config/MongooseConfig');
require('dotenv').config();
const upload = require('./Config/MulterConfig');
const FileModel = require('./Models/FileModel');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));



app.get('/', (req, res) => {
  res.send('File Management System Backend is running');
});



app.post('/upload', upload.single('file'), async (req, res) => {
  
  //console.log(req.file);
  const createdFile = await FileModel.create({
    file: req.file.buffer.toString('base64'),
    originalname: req.file.originalname,
    mimetype: req.file.mimetype,
    filetype: path.extname(req.file.originalname).toLowerCase().slice(1),
    size: req.file.size
  });

  res.status(201).json({ message: 'File uploaded successfully', file: createdFile });
});



app.get('/files', async (req, res) => {
  const files = await FileModel.find().sort({ createdAt: -1 });
  res.status(200).json(files);
});



app.get('/download/:id', async (req, res) => {
  const { id } = req.params;
  const file = await FileModel.findById(id);

  if (!file) {
    return res.status(404).json({ message: 'File not found' });
  }

  const buffer = Buffer.from(file.file, 'base64');

  res.set({
    'Content-Type': file.mimetype,
    'Content-Disposition': `attachment; filename="${file.originalname}"`,
  });

  res.send(buffer);


});

app.get('/view/:id', async (req, res) => {
  const { id } = req.params;
  const file = await FileModel.findById(id);

  if (!file) {
    return res.status(404).json({ message: 'File not found' });
  }

  const buffer = Buffer.from(file.file, 'base64');

  res.set({
    'Content-Type': file.mimetype,
    'Content-Disposition': `inline; filename="${file.originalname}"`,
  });

  res.send(buffer);
});

app.delete('/delete/:id', async (req, res) => {
  const { id } = req.params;
  const file = await FileModel.findByIdAndDelete(id);
  if (!file) {
    return res.status(404).json({ message: 'File not found' });
  }
  res.status(200).json({ message: 'File deleted successfully' });
});

app.listen(process.env.PORT || 5000, () => {
  console.log(`Server is running on port ${process.env.PORT || 5000}`);
});
