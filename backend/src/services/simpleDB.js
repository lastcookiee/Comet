// FREE ALTERNATIVE: Simple JSON File Database (no MongoDB needed)
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

class SimpleDB {
  constructor() {
    this.dbDir = path.join(__dirname, '../../data');
    this.users = path.join(this.dbDir, 'users.json');
    this.videos = path.join(this.dbDir, 'videos.json');
    this.sessions = path.join(this.dbDir, 'sessions.json');
    
    this.initDB();
  }

  async initDB() {
    try {
      await fs.mkdir(this.dbDir, { recursive: true });
      
      // Initialize files if they don't exist
      const files = [
        { path: this.users, data: [] },
        { path: this.videos, data: [] },
        { path: this.sessions, data: [] }
      ];

      for (const file of files) {
        try {
          await fs.access(file.path);
        } catch {
          await fs.writeFile(file.path, JSON.stringify(file.data, null, 2));
        }
      }
      
      console.log('📁 Simple JSON database initialized');
    } catch (error) {
      console.error('❌ Database init error:', error);
    }
  }

  async readData(filePath) {
    try {
      const data = await fs.readFile(filePath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      return [];
    }
  }

  async writeData(filePath, data) {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
  }

  generateId() {
    return crypto.randomBytes(12).toString('hex');
  }

  // User operations
  async createUser(userData) {
    const users = await this.readData(this.users);
    const newUser = {
      _id: this.generateId(),
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    users.push(newUser);
    await this.writeData(this.users, users);
    return newUser;
  }

  async findUserByEmail(email) {
    const users = await this.readData(this.users);
    return users.find(user => user.email === email);
  }

  async findUserById(id) {
    const users = await this.readData(this.users);
    return users.find(user => user._id === id);
  }

  async updateUser(id, updateData) {
    const users = await this.readData(this.users);
    const index = users.findIndex(user => user._id === id);
    
    if (index !== -1) {
      users[index] = {
        ...users[index],
        ...updateData,
        updatedAt: new Date()
      };
      await this.writeData(this.users, users);
      return users[index];
    }
    return null;
  }

  // Video operations
  async createVideo(videoData) {
    const videos = await this.readData(this.videos);
    const newVideo = {
      _id: this.generateId(),
      ...videoData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    videos.push(newVideo);
    await this.writeData(this.videos, videos);
    return newVideo;
  }

  async findVideosByUserId(userId) {
    const videos = await this.readData(this.videos);
    return videos.filter(video => video.userId === userId);
  }

  async findVideoById(id) {
    const videos = await this.readData(this.videos);
    return videos.find(video => video._id === id);
  }

  async updateVideo(id, updateData) {
    const videos = await this.readData(this.videos);
    const index = videos.findIndex(video => video._id === id);
    
    if (index !== -1) {
      videos[index] = {
        ...videos[index],
        ...updateData,
        updatedAt: new Date()
      };
      await this.writeData(this.videos, videos);
      return videos[index];
    }
    return null;
  }

  // Session operations (for tokens)
  async createSession(sessionData) {
    const sessions = await this.readData(this.sessions);
    const newSession = {
      _id: this.generateId(),
      ...sessionData,
      createdAt: new Date()
    };
    
    sessions.push(newSession);
    await this.writeData(this.sessions, sessions);
    return newSession;
  }

  async findSession(token) {
    const sessions = await this.readData(this.sessions);
    return sessions.find(session => session.token === token);
  }

  async deleteSession(token) {
    const sessions = await this.readData(this.sessions);
    const filtered = sessions.filter(session => session.token !== token);
    await this.writeData(this.sessions, filtered);
  }

  // Connection mock for compatibility
  connect() {
    return Promise.resolve();
  }

  disconnect() {
    return Promise.resolve();
  }
}

module.exports = new SimpleDB();
