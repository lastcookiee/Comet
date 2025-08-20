const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const Video = require('../models/Video');
const User = require('../models/User');
const { uploadToS3, deleteFromS3, generatePresignedUrl } = require('../services/s3Service');
const { processVideo } = require('../services/videoProcessingService');
const { analyzeVideoWithAI } = require('../services/aiService');

const router = express.Router();

// Configure multer for video uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: process.env.MAX_FILE_SIZE || 500 * 1024 * 1024, // 500MB default
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/mkv', 'video/webm'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only video files are allowed.'));
    }
  }
});

// @desc    Upload and process video
// @route   POST /api/videos/upload
// @access  Private
router.post('/upload', upload.single('video'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No video file provided'
      });
    }

    const { title, description, prompt, settings } = req.body;

    if (!title || !prompt) {
      return res.status(400).json({
        success: false,
        message: 'Title and prompt are required'
      });
    }

    // Get user and check if they can process more videos
    const user = await User.findById(req.user.userId);
    if (!user.canProcessVideo()) {
      return res.status(403).json({
        success: false,
        message: 'You have reached your monthly video processing limit. Please upgrade your plan.'
      });
    }

    // Check file size against user's plan
    const limits = user.getPlanLimits();
    if (req.file.size > limits.maxVideoSize) {
      return res.status(413).json({
        success: false,
        message: `File size exceeds your plan limit of ${Math.round(limits.maxVideoSize / (1024 * 1024))}MB`
      });
    }

    // Generate unique filename
    const fileExtension = path.extname(req.file.originalname);
    const filename = `${uuidv4()}${fileExtension}`;
    const s3Key = `videos/original/${user._id}/${filename}`;

    // Upload to S3
    const uploadResult = await uploadToS3(req.file.buffer, s3Key, req.file.mimetype);

    // Parse settings if provided
    let videoSettings = {
      outputFormat: 'mp4',
      quality: '1080p',
      frameRate: 30,
      compression: 'medium'
    };

    if (settings) {
      try {
        const parsedSettings = typeof settings === 'string' ? JSON.parse(settings) : settings;
        videoSettings = { ...videoSettings, ...parsedSettings };
      } catch (parseError) {
        console.error('Error parsing settings:', parseError);
      }
    }

    // Create video record
    const video = new Video({
      userId: user._id,
      title,
      description,
      prompt,
      originalFile: {
        filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        s3Key,
        s3Url: uploadResult.Location
      },
      settings: videoSettings,
      status: 'uploaded'
    });

    await video.save();

    // Start video processing asynchronously
    processVideoAsync(video._id);

    // Increment user's video usage
    await user.incrementVideoUsage();

    res.status(201).json({
      success: true,
      message: 'Video uploaded successfully and processing started',
      data: {
        videoId: video._id,
        status: video.status,
        title: video.title
      }
    });

  } catch (error) {
    console.error('Video upload error:', error);
    
    if (error.message === 'Invalid file type. Only video files are allowed.') {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to upload video'
    });
  }
});

// Async function to process video
async function processVideoAsync(videoId) {
  try {
    const video = await Video.findById(videoId);
    if (!video) return;

    // Update status to processing
    video.status = 'processing';
    await video.save();

    // Get video metadata and analyze with AI
    video.addLog('info', 'Starting AI analysis...');
    const aiAnalysis = await analyzeVideoWithAI(video.originalFile.s3Url);
    video.aiAnalysis = aiAnalysis;
    await video.save();

    // Process video based on prompt and settings
    video.addLog('info', 'Starting video processing...');
    const processedResult = await processVideo(video);

    // Upload processed video to S3
    const processedS3Key = `videos/processed/${video.userId}/${uuidv4()}.${video.settings.outputFormat}`;
    const processedUpload = await uploadToS3(
      processedResult.buffer,
      processedS3Key,
      `video/${video.settings.outputFormat}`
    );

    // Generate thumbnail
    video.addLog('info', 'Generating thumbnail...');
    const thumbnailResult = await generateThumbnail(processedResult.buffer);
    const thumbnailS3Key = `videos/thumbnails/${video.userId}/${uuidv4()}.jpg`;
    const thumbnailUpload = await uploadToS3(
      thumbnailResult,
      thumbnailS3Key,
      'image/jpeg'
    );

    // Update video with processed file info
    await video.markCompleted({
      filename: path.basename(processedS3Key),
      size: processedResult.size,
      duration: processedResult.duration,
      resolution: processedResult.resolution,
      frameRate: processedResult.frameRate,
      s3Key: processedS3Key,
      s3Url: processedUpload.Location
    });

    // Update thumbnail info
    video.thumbnail = {
      s3Key: thumbnailS3Key,
      s3Url: thumbnailUpload.Location
    };
    await video.save();

    console.log(`Video ${videoId} processed successfully`);

  } catch (error) {
    console.error(`Video processing failed for ${videoId}:`, error);
    
    const video = await Video.findById(videoId);
    if (video) {
      await video.markFailed(error);
    }
  }
}

// @desc    Get user's videos
// @route   GET /api/videos
// @access  Private
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

    // Build query
    const query = { userId: req.user.userId };
    if (status) {
      query.status = status;
    }

    // Execute query with pagination
    const videos = await Video.find(query)
      .sort({ [sortBy]: sortOrder })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-processingLog'); // Exclude logs from list view

    const total = await Video.countDocuments(query);

    res.json({
      success: true,
      data: {
        videos,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get videos error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch videos'
    });
  }
});

// @desc    Get video by ID
// @route   GET /api/videos/:id
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const video = await Video.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Update last viewed timestamp
    video.metadata.lastViewedAt = new Date();
    await video.save();

    res.json({
      success: true,
      data: { video }
    });

  } catch (error) {
    console.error('Get video error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch video'
    });
  }
});

// @desc    Download video
// @route   GET /api/videos/:id/download
// @access  Private
router.get('/:id/download', async (req, res) => {
  try {
    const video = await Video.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    if (video.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Video is not ready for download'
      });
    }

    // Generate presigned URL for download
    const downloadUrl = await generatePresignedUrl(
      video.processedFile.s3Key,
      3600, // 1 hour expiry
      video.processedFile.filename
    );

    // Increment download count
    video.metadata.downloadCount += 1;
    await video.save();

    res.json({
      success: true,
      data: {
        downloadUrl,
        filename: video.processedFile.filename,
        expiresIn: 3600
      }
    });

  } catch (error) {
    console.error('Download video error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate download link'
    });
  }
});

// @desc    Delete video
// @route   DELETE /api/videos/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const video = await Video.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    // Delete files from S3
    const deletePromises = [];
    
    if (video.originalFile.s3Key) {
      deletePromises.push(deleteFromS3(video.originalFile.s3Key));
    }
    
    if (video.processedFile.s3Key) {
      deletePromises.push(deleteFromS3(video.processedFile.s3Key));
    }
    
    if (video.thumbnail.s3Key) {
      deletePromises.push(deleteFromS3(video.thumbnail.s3Key));
    }

    await Promise.all(deletePromises);

    // Delete video record
    await Video.findByIdAndDelete(video._id);

    // Update user storage usage
    const user = await User.findById(req.user.userId);
    if (user) {
      user.usage.storageUsedBytes -= (video.originalFile.size + (video.processedFile.size || 0));
      user.usage.videosProcessedThisMonth = Math.max(0, user.usage.videosProcessedThisMonth - 1);
      await user.save();
    }

    res.json({
      success: true,
      message: 'Video deleted successfully'
    });

  } catch (error) {
    console.error('Delete video error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete video'
    });
  }
});

// @desc    Get video processing status
// @route   GET /api/videos/:id/status
// @access  Private
router.get('/:id/status', async (req, res) => {
  try {
    const video = await Video.findOne({
      _id: req.params.id,
      userId: req.user.userId
    }).select('status processingProgress processingLog error');

    if (!video) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    res.json({
      success: true,
      data: {
        status: video.status,
        progress: video.processingProgress,
        logs: video.processingLog.slice(-5), // Last 5 log entries
        error: video.error
      }
    });

  } catch (error) {
    console.error('Get video status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch video status'
    });
  }
});

module.exports = router;
