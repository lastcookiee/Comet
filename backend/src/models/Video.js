// FREE ALTERNATIVE: Simple Video Model (works with JSON database)
const simpleDB = require('../services/simpleDB');
const crypto = require('crypto');

class Video {
  constructor(videoData) {
    this._id = videoData._id;
    this.userId = videoData.userId;
    this.title = videoData.title;
    this.description = videoData.description || '';
    this.prompt = videoData.prompt;
    this.originalFile = videoData.originalFile || {};
    this.processedFile = videoData.processedFile || {};
    this.thumbnail = videoData.thumbnail || {};
    this.status = videoData.status || 'uploaded';
    this.processingProgress = videoData.processingProgress || 0;
    this.processingLog = videoData.processingLog || [];
    this.error = videoData.error || {};
    this.settings = videoData.settings || {
      outputFormat: 'mp4',
      quality: '1080p',
      frameRate: 30,
      compression: 'medium'
    };
    this.aiAnalysis = videoData.aiAnalysis || {
      detectedObjects: [],
      sceneBreaks: [],
      audioAnalysis: { hasAudio: false, volume: null, speechDetected: false },
      suggestions: []
    };
    this.sharing = videoData.sharing || {
      isPublic: false,
      shareToken: null,
      allowDownload: false,
      views: 0
    };
    this.tags = videoData.tags || [];
    this.metadata = videoData.metadata || {
      uploadedAt: new Date(),
      processedAt: null,
      downloadCount: 0,
      lastViewedAt: null
    };
    this.createdAt = videoData.createdAt;
    this.updatedAt = videoData.updatedAt;
  }

  // Static methods
  static async create(videoData) {
    const video = await simpleDB.createVideo(videoData);
    return new Video(video);
  }

  static async find(query = {}) {
    let videos = [];
    
    if (query.userId) {
      videos = await simpleDB.findVideosByUserId(query.userId);
    }
    
    return videos.map(video => new Video(video));
  }

  static async findById(id) {
    const video = await simpleDB.findVideoById(id);
    return video ? new Video(video) : null;
  }

  static async findOne(query) {
    if (query._id) {
      return await Video.findById(query._id);
    }
    
    const videos = await Video.find(query);
    return videos.length > 0 ? videos[0] : null;
  }

  // Instance methods
  async save() {
    const updated = await simpleDB.updateVideo(this._id, {
      userId: this.userId,
      title: this.title,
      description: this.description,
      prompt: this.prompt,
      originalFile: this.originalFile,
      processedFile: this.processedFile,
      thumbnail: this.thumbnail,
      status: this.status,
      processingProgress: this.processingProgress,
      processingLog: this.processingLog,
      error: this.error,
      settings: this.settings,
      aiAnalysis: this.aiAnalysis,
      sharing: this.sharing,
      tags: this.tags,
      metadata: this.metadata
    });
    
    if (updated) {
      Object.assign(this, updated);
    }
    return this;
  }

  async addLog(level, message) {
    this.processingLog.push({
      level,
      message,
      timestamp: new Date()
    });
    return await this.save();
  }

  async updateProgress(progress, message = null) {
    this.processingProgress = Math.max(0, Math.min(100, progress));
    
    if (message) {
      await this.addLog('info', message);
    }
    
    return await this.save();
  }

  async markCompleted(processedFileData) {
    this.status = 'completed';
    this.processingProgress = 100;
    this.metadata.processedAt = new Date();
    
    if (processedFileData) {
      this.processedFile = { ...this.processedFile, ...processedFileData };
    }
    
    await this.addLog('info', 'Video processing completed successfully');
    return await this.save();
  }

  async markFailed(error) {
    this.status = 'failed';
    this.error = {
      message: error.message || 'Unknown error',
      code: error.code || 'UNKNOWN_ERROR',
      timestamp: new Date()
    };
    
    await this.addLog('error', `Processing failed: ${error.message}`);
    return await this.save();
  }

  async generateShareToken() {
    this.sharing.shareToken = crypto.randomBytes(32).toString('hex');
    return await this.save();
  }

  async incrementViews() {
    this.sharing.views += 1;
    this.metadata.lastViewedAt = new Date();
    return await this.save();
  }

  // Virtual-like getter for processing time
  get processingTime() {
    if (this.metadata.processedAt && this.metadata.uploadedAt) {
      return this.metadata.processedAt - this.metadata.uploadedAt;
    }
    return null;
  }
}

module.exports = Video;
