const ffmpeg = require('fluent-ffmpeg');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');

// Set FFmpeg paths if specified in environment
if (process.env.FFMPEG_PATH) {
  ffmpeg.setFfmpegPath(process.env.FFMPEG_PATH);
}

if (process.env.FFPROBE_PATH) {
  ffmpeg.setFfprobePath(process.env.FFPROBE_PATH);
}

// Process video based on AI prompt and settings
const processVideo = async (video) => {
  return new Promise(async (resolve, reject) => {
    try {
      const tempDir = path.join(__dirname, '../../temp');
      const inputFile = path.join(tempDir, `input_${uuidv4()}.${path.extname(video.originalFile.filename)}`);
      const outputFile = path.join(tempDir, `output_${uuidv4()}.${video.settings.outputFormat}`);

      // Ensure temp directory exists
      await fs.mkdir(tempDir, { recursive: true });

      // Download original file from S3 (you'll need to implement this)
      // For now, we'll simulate the processing
      
      // Parse AI prompt to determine effects and modifications
      const effects = parseAIPrompt(video.prompt);
      
      // Get video information first
      const videoInfo = await getVideoInfo(video.originalFile.s3Url);
      
      // Start FFmpeg processing
      let ffmpegCommand = ffmpeg(video.originalFile.s3Url);

      // Apply resolution settings
      const targetResolution = parseResolution(video.settings.quality);
      ffmpegCommand = ffmpegCommand.size(`${targetResolution.width}x${targetResolution.height}`);

      // Apply frame rate
      ffmpegCommand = ffmpegCommand.fps(video.settings.frameRate);

      // Apply effects based on AI prompt analysis
      ffmpegCommand = applyVideoEffects(ffmpegCommand, effects, video);

      // Set output format and quality
      ffmpegCommand = setOutputQuality(ffmpegCommand, video.settings);

      // Progress tracking
      ffmpegCommand.on('progress', (progress) => {
        const percent = Math.round(progress.percent || 0);
        video.updateProgress(percent, `Processing: ${percent}% complete`);
      });

      // Error handling
      ffmpegCommand.on('error', (err) => {
        console.error('FFmpeg error:', err);
        reject(new Error(`Video processing failed: ${err.message}`));
      });

      // Success handling
      ffmpegCommand.on('end', async () => {
        try {
          // Read processed file
          const processedBuffer = await fs.readFile(outputFile);
          
          // Get processed video info
          const processedInfo = await getVideoInfo(outputFile);
          
          // Clean up temp files
          await fs.unlink(inputFile).catch(() => {});
          await fs.unlink(outputFile).catch(() => {});

          resolve({
            buffer: processedBuffer,
            size: processedBuffer.length,
            duration: processedInfo.duration,
            resolution: {
              width: processedInfo.width,
              height: processedInfo.height
            },
            frameRate: processedInfo.frameRate
          });
        } catch (error) {
          reject(error);
        }
      });

      // Start processing
      ffmpegCommand.save(outputFile);

    } catch (error) {
      reject(error);
    }
  });
};

// Parse AI prompt to extract effects and modifications
const parseAIPrompt = (prompt) => {
  const effects = {
    colorGrading: false,
    stabilization: false,
    transitions: [],
    filters: [],
    audio: {},
    speed: 1.0,
    cuts: [],
    text: [],
    music: null
  };

  const lowerPrompt = prompt.toLowerCase();

  // Color grading keywords
  if (lowerPrompt.includes('cinematic') || lowerPrompt.includes('color grade') || lowerPrompt.includes('color correct')) {
    effects.colorGrading = 'cinematic';
  }
  if (lowerPrompt.includes('vintage') || lowerPrompt.includes('sepia') || lowerPrompt.includes('retro')) {
    effects.colorGrading = 'vintage';
  }
  if (lowerPrompt.includes('bright') || lowerPrompt.includes('vivid') || lowerPrompt.includes('saturated')) {
    effects.colorGrading = 'vibrant';
  }

  // Stabilization
  if (lowerPrompt.includes('stabilize') || lowerPrompt.includes('smooth') || lowerPrompt.includes('shaky')) {
    effects.stabilization = true;
  }

  // Speed effects
  if (lowerPrompt.includes('slow motion') || lowerPrompt.includes('slow-mo')) {
    effects.speed = 0.5;
  }
  if (lowerPrompt.includes('fast') || lowerPrompt.includes('speed up') || lowerPrompt.includes('time lapse')) {
    effects.speed = 2.0;
  }

  // Transitions
  if (lowerPrompt.includes('fade') || lowerPrompt.includes('transition')) {
    effects.transitions.push('fade');
  }
  if (lowerPrompt.includes('cut') || lowerPrompt.includes('quick')) {
    effects.transitions.push('cut');
  }

  // Filters
  if (lowerPrompt.includes('blur') || lowerPrompt.includes('gaussian')) {
    effects.filters.push('blur');
  }
  if (lowerPrompt.includes('sharpen') || lowerPrompt.includes('crisp')) {
    effects.filters.push('sharpen');
  }
  if (lowerPrompt.includes('grain') || lowerPrompt.includes('noise')) {
    effects.filters.push('grain');
  }

  // Audio effects
  if (lowerPrompt.includes('loud') || lowerPrompt.includes('amplify') || lowerPrompt.includes('boost audio')) {
    effects.audio.amplify = 1.5;
  }
  if (lowerPrompt.includes('quiet') || lowerPrompt.includes('reduce volume')) {
    effects.audio.amplify = 0.7;
  }
  if (lowerPrompt.includes('remove audio') || lowerPrompt.includes('mute')) {
    effects.audio.remove = true;
  }

  return effects;
};

// Apply video effects based on parsed prompt
const applyVideoEffects = (ffmpegCommand, effects, video) => {
  let videoFilters = [];
  let audioFilters = [];

  // Color grading
  if (effects.colorGrading === 'cinematic') {
    videoFilters.push('eq=contrast=1.2:brightness=0.1:saturation=1.1');
    videoFilters.push('curves=increase=0.1');
  } else if (effects.colorGrading === 'vintage') {
    videoFilters.push('eq=contrast=0.9:brightness=0.05:saturation=0.8');
    videoFilters.push('colorbalance=rs=0.1:gs=0.05:bs=-0.1');
  } else if (effects.colorGrading === 'vibrant') {
    videoFilters.push('eq=contrast=1.3:brightness=0.1:saturation=1.4');
  }

  // Stabilization
  if (effects.stabilization) {
    videoFilters.push('deshake');
  }

  // Speed effects
  if (effects.speed !== 1.0) {
    const speedFilter = `setpts=${1/effects.speed}*PTS`;
    videoFilters.push(speedFilter);
    
    if (!effects.audio.remove) {
      audioFilters.push(`atempo=${effects.speed}`);
    }
  }

  // Visual filters
  if (effects.filters.includes('blur')) {
    videoFilters.push('gblur=sigma=2');
  }
  if (effects.filters.includes('sharpen')) {
    videoFilters.push('unsharp=5:5:1.0:5:5:0.0');
  }
  if (effects.filters.includes('grain')) {
    videoFilters.push('noise=alls=20:allf=t+u');
  }

  // Audio effects
  if (effects.audio.remove) {
    ffmpegCommand = ffmpegCommand.noAudio();
  } else {
    if (effects.audio.amplify) {
      audioFilters.push(`volume=${effects.audio.amplify}`);
    }
  }

  // Apply video filters
  if (videoFilters.length > 0) {
    ffmpegCommand = ffmpegCommand.videoFilters(videoFilters);
  }

  // Apply audio filters
  if (audioFilters.length > 0) {
    ffmpegCommand = ffmpegCommand.audioFilters(audioFilters);
  }

  return ffmpegCommand;
};

// Set output quality based on settings
const setOutputQuality = (ffmpegCommand, settings) => {
  // Video codec
  ffmpegCommand = ffmpegCommand.videoCodec('libx264');

  // Quality settings
  const qualityMap = {
    'low': { crf: 28, preset: 'fast' },
    'medium': { crf: 23, preset: 'medium' },
    'high': { crf: 18, preset: 'slow' }
  };

  const quality = qualityMap[settings.compression] || qualityMap.medium;
  
  ffmpegCommand = ffmpegCommand
    .addOption('-crf', quality.crf)
    .addOption('-preset', quality.preset);

  // Audio codec and quality
  if (!ffmpegCommand._inputs[0].isStream || !ffmpegCommand._noAudio) {
    ffmpegCommand = ffmpegCommand
      .audioCodec('aac')
      .audioBitrate('128k');
  }

  // Output format specific settings
  if (settings.outputFormat === 'mp4') {
    ffmpegCommand = ffmpegCommand.format('mp4');
  } else if (settings.outputFormat === 'webm') {
    ffmpegCommand = ffmpegCommand
      .videoCodec('libvpx-vp9')
      .format('webm');
  }

  return ffmpegCommand;
};

// Get video information
const getVideoInfo = (input) => {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(input, (err, metadata) => {
      if (err) {
        reject(err);
        return;
      }

      const videoStream = metadata.streams.find(stream => stream.codec_type === 'video');
      const audioStream = metadata.streams.find(stream => stream.codec_type === 'audio');

      resolve({
        duration: metadata.format.duration,
        size: metadata.format.size,
        bitrate: metadata.format.bit_rate,
        width: videoStream?.width,
        height: videoStream?.height,
        frameRate: videoStream ? eval(videoStream.r_frame_rate) : null,
        hasAudio: !!audioStream,
        audioCodec: audioStream?.codec_name,
        videoCodec: videoStream?.codec_name
      });
    });
  });
};

// Parse resolution from quality setting
const parseResolution = (quality) => {
  const resolutions = {
    '480p': { width: 854, height: 480 },
    '720p': { width: 1280, height: 720 },
    '1080p': { width: 1920, height: 1080 },
    '1440p': { width: 2560, height: 1440 },
    '4k': { width: 3840, height: 2160 },
    '8k': { width: 7680, height: 4320 }
  };

  return resolutions[quality] || resolutions['1080p'];
};

// Generate video thumbnail
const generateThumbnail = (videoBuffer) => {
  return new Promise((resolve, reject) => {
    const tempDir = path.join(__dirname, '../../temp');
    const tempVideoFile = path.join(tempDir, `thumb_video_${uuidv4()}.mp4`);
    const tempImageFile = path.join(tempDir, `thumb_${uuidv4()}.jpg`);

    fs.writeFile(tempVideoFile, videoBuffer)
      .then(() => {
        ffmpeg(tempVideoFile)
          .screenshots({
            count: 1,
            folder: tempDir,
            filename: path.basename(tempImageFile),
            timemarks: ['10%'] // Take screenshot at 10% of video
          })
          .on('end', async () => {
            try {
              // Optimize thumbnail with Sharp
              const optimizedBuffer = await sharp(tempImageFile)
                .resize(640, 360, { fit: 'cover' })
                .jpeg({ quality: 80 })
                .toBuffer();

              // Clean up temp files
              await fs.unlink(tempVideoFile).catch(() => {});
              await fs.unlink(tempImageFile).catch(() => {});

              resolve(optimizedBuffer);
            } catch (error) {
              reject(error);
            }
          })
          .on('error', reject);
      })
      .catch(reject);
  });
};

// Extract audio from video
const extractAudio = (videoPath, outputPath) => {
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .noVideo()
      .audioCodec('mp3')
      .save(outputPath)
      .on('end', resolve)
      .on('error', reject);
  });
};

// Add watermark to video
const addWatermark = (inputPath, watermarkPath, outputPath, position = 'bottom-right') => {
  return new Promise((resolve, reject) => {
    const positions = {
      'top-left': 'overlay=10:10',
      'top-right': 'overlay=W-w-10:10',
      'bottom-left': 'overlay=10:H-h-10',
      'bottom-right': 'overlay=W-w-10:H-h-10',
      'center': 'overlay=(W-w)/2:(H-h)/2'
    };

    ffmpeg(inputPath)
      .input(watermarkPath)
      .complexFilter([positions[position] || positions['bottom-right']])
      .save(outputPath)
      .on('end', resolve)
      .on('error', reject);
  });
};

module.exports = {
  processVideo,
  getVideoInfo,
  generateThumbnail,
  extractAudio,
  addWatermark,
  parseAIPrompt
};
