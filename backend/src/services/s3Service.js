// FREE ALTERNATIVE: Local File Storage (no AWS costs)
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

// Create uploads directory structure
const uploadsDir = path.join(__dirname, '../../uploads');
const videosDir = path.join(uploadsDir, 'videos');
const processedDir = path.join(uploadsDir, 'processed');

// Ensure directories exist
const ensureDirectories = async () => {
  for (const dir of [uploadsDir, videosDir, processedDir]) {
    try {
      await fs.mkdir(dir, { recursive: true });
    } catch (error) {
      // Directory might already exist
    }
  }
};

// Generate unique filename
const generateUniqueFilename = (originalFilename) => {
  const ext = path.extname(originalFilename);
  const name = path.basename(originalFilename, ext);
  const timestamp = Date.now();
  const random = crypto.randomBytes(4).toString('hex');
  return `${name}_${timestamp}_${random}${ext}`;
};

// Upload file to local storage
const uploadToS3 = async (buffer, key, contentType) => {
  await ensureDirectories();
  
  const filePath = path.join(uploadsDir, key);
  const dir = path.dirname(filePath);
  
  // Ensure subdirectory exists
  await fs.mkdir(dir, { recursive: true });
  
  try {
    await fs.writeFile(filePath, buffer);
    console.log('✅ File saved locally:', key);
    
    return {
      Location: `/uploads/${key}`,
      Key: key,
      Bucket: 'local-storage'
    };
  } catch (error) {
    console.error('❌ Local storage error:', error);
    throw new Error('Failed to save file locally');
  }
};

// Download file from local storage
const downloadFromS3 = async (key) => {
  const filePath = path.join(uploadsDir, key);
  
  try {
    const buffer = await fs.readFile(filePath);
    return buffer;
  } catch (error) {
    console.error('❌ Local download error:', error);
    throw new Error('Failed to read file from local storage');
  }
};

// Delete file from local storage
const deleteFromS3 = async (key) => {
  const filePath = path.join(uploadsDir, key);
  
  try {
    await fs.unlink(filePath);
    console.log('🗑️ File deleted locally:', key);
    return true;
  } catch (error) {
    console.error('❌ Local delete error:', error);
    throw new Error('Failed to delete file from local storage');
  }
};

// Generate URL for local file access
const generatePresignedUrl = async (key, expiresIn = 3600, filename = null) => {
  // For local storage, return a direct URL
  return `/uploads/${key}`;
};

// Check if file exists locally
const fileExistsInS3 = async (key) => {
  const filePath = path.join(uploadsDir, key);
  
  try {
    await fs.access(filePath);
    return true;
  } catch (error) {
    return false;
  }
};

// Get file metadata from local storage
const getFileMetadata = async (key) => {
  const filePath = path.join(uploadsDir, key);
  
  try {
    const stats = await fs.stat(filePath);
    return {
      size: stats.size,
      lastModified: stats.mtime,
      contentType: 'application/octet-stream', // Default type
      etag: crypto.createHash('md5').update(key).digest('hex')
    };
  } catch (error) {
    console.error('❌ Get metadata error:', error);
    throw new Error('Failed to get file metadata');
  }
};

// List files in local folder
const listFilesInFolder = async (prefix, maxKeys = 1000) => {
  const folderPath = path.join(uploadsDir, prefix);
  
  try {
    const files = await fs.readdir(folderPath, { withFileTypes: true });
    const fileList = [];
    
    for (const file of files.slice(0, maxKeys)) {
      if (file.isFile()) {
        const filePath = path.join(folderPath, file.name);
        const stats = await fs.stat(filePath);
        fileList.push({
          key: path.join(prefix, file.name).replace(/\\/g, '/'),
          size: stats.size,
          lastModified: stats.mtime,
          etag: crypto.createHash('md5').update(file.name).digest('hex')
        });
      }
    }
    
    return fileList;
  } catch (error) {
    console.error('❌ List files error:', error);
    return [];
  }
};

// Copy file within local storage
const copyFileInS3 = async (sourceKey, destinationKey) => {
  const sourcePath = path.join(uploadsDir, sourceKey);
  const destPath = path.join(uploadsDir, destinationKey);
  const destDir = path.dirname(destPath);
  
  try {
    await fs.mkdir(destDir, { recursive: true });
    await fs.copyFile(sourcePath, destPath);
    console.log('📋 File copied locally:', sourceKey, '->', destinationKey);
    return { success: true };
  } catch (error) {
    console.error('❌ Local copy error:', error);
    throw new Error('Failed to copy file locally');
  }
};

// Get total storage usage for a user
const getUserStorageUsage = async (userId) => {
  const prefix = `videos/${userId}/`;
  
  try {
    const files = await listFilesInFolder(prefix);
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);
    return {
      totalFiles: files.length,
      totalSize,
      files
    };
  } catch (error) {
    console.error('❌ Get storage usage error:', error);
    return { totalFiles: 0, totalSize: 0, files: [] };
  }
};

// Cleanup old files (for maintenance)
const cleanupOldFiles = async (olderThanDays = 30) => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

  try {
    const allFiles = await listFilesInFolder('videos/temp/');
    const oldFiles = allFiles.filter(file => file.lastModified < cutoffDate);

    const deletePromises = oldFiles.map(file => deleteFromS3(file.key));
    await Promise.all(deletePromises);

    return {
      deletedCount: oldFiles.length,
      deletedFiles: oldFiles.map(f => f.key)
    };
  } catch (error) {
    console.error('❌ Cleanup error:', error);
    return { deletedCount: 0, deletedFiles: [] };
  }
};

// Initialize local storage
ensureDirectories().then(() => {
  console.log('📁 Local storage initialized');
});

module.exports = {
  uploadToS3,
  downloadFromS3,
  deleteFromS3,
  generatePresignedUrl,
  fileExistsInS3,
  getFileMetadata,
  listFilesInFolder,
  copyFileInS3,
  getUserStorageUsage,
  cleanupOldFiles
};
