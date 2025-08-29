// Simple chat backend using Express + Socket.io + MongoDB
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/chatapp';

// Models
const UserSchema = new mongoose.Schema({ username: String, password: String });
const MessageSchema = new mongoose.Schema({
  room: String, from: String, text: String, at: { type: Date, default: Date.now }
});
const User = mongoose.model('User', UserSchema);
const Message = mongoose.model('Message', MessageSchema);

async function main() {
  await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB:', MONGODB_URI);

  const app = express();
  app.use(cors());
  app.use(express.json());

  // Simple register/login
  app.post('/api/register', async (req,res)=>{
    const { username, password } = req.body;
    if(!username || !password) return res.status(400).json({error:'missing fields'});
    const existing = await User.findOne({username});
    if(existing) return res.status(400).json({error:'user exists'});
    const hashed = await bcrypt.hash(password, 8);
    const u = await User.create({username, password: hashed});
    const token = jwt.sign({id:u._id, username}, JWT_SECRET, {expiresIn:'7d'});
    res.json({token, username});
  });

  app.post('/api/login', async (req,res)=>{
    const { username, password } = req.body;
    if(!username || !password) return res.status(400).json({error:'missing fields'});
    const u = await User.findOne({username});
    if(!u) return res.status(400).json({error:'invalid'});
    const ok = await bcrypt.compare(password, u.password);
    if(!ok) return res.status(400).json({error:'invalid'});
    const token = jwt.sign({id:u._id, username}, JWT_SECRET, {expiresIn:'7d'});
    res.json({token, username});
  });

  app.get('/api/messages/:room', async (req,res)=>{
    const { room } = req.params;
    const msgs = await Message.find({room}).sort({at:1}).limit(500);
    res.json(msgs);
  });

  const server = http.createServer(app);
  const io = new Server(server, { cors: { origin: '*' }});

  io.use((socket, next) => {
    const token = socket.handshake.auth && socket.handshake.auth.token;
    if(!token) return next();
    try {
      const data = jwt.verify(token, JWT_SECRET);
      socket.user = data;
    } catch(e) {}
    next();
  });

  io.on('connection', (socket) => {
    console.log('socket connected', socket.id, socket.user && socket.user.username);
    socket.on('join', (room) => {
      socket.join(room);
      socket.currentRoom = room;
      io.to(room).emit('system', {text:`${socket.user ? socket.user.username : 'Anon'} joined ${room}`});
    });
    socket.on('leave', (room) => {
      socket.leave(room);
    });
    socket.on('message', async (payload) => {
      // payload: {room, text}
      const from = socket.user ? socket.user.username : 'Anon';
      const msg = await Message.create({room: payload.room, from, text: payload.text});
      io.to(payload.room).emit('message', msg);
    });
    socket.on('disconnect', ()=>{});
  });

  server.listen(PORT, ()=>console.log('Server listening on', PORT));
}

main().catch(err=>{console.error(err); process.exit(1);});
