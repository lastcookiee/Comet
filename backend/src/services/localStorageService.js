const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class LocalStorageService {
  constructor() {
    this.uploadsDir = path.join(__dirname, '../../uploads');
    this.videosDir = path.join(this.uploadsDir, 'videos');
    this.processedDir = path.join(this.uploadsDir, 'processed');
    
    // Create directories if they don't exist
    this.ensureDirectories();
  }

  ensureDirectories() {
    [this.uploadsDir, this.videosDir, this.processedDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`📁 Created directory: ${dir}`);
      }
    });
  }

  generateFileName(originalName) {
    const ext = path.extname(originalName);
    const name = path.basename(originalName, ext);
    const timestamp = Date.now();
    const random = crypto.randomBytes(4).toString('hex');
    return `${name}_${timestamp}_${random}${ext}`;
  }

  async uploadFile(file, folder = 'videos') {
    try {
      const fileName = this.generateFileName(file.originalname);
      const targetDir = folder === 'processed' ? this.processedDir : this.videosDir;
      const filePath = path.join(targetDir, fileName);
      
      // Write file to local storage
      await fs.promises.writeFile(filePath, file.buffer);
      
      console.log(`✅ File uploaded locally: ${fileName}`);
      
      return {
        success: true,
        fileName,
        filePath,
        url: `/uploads/${folder}/${fileName}`,
        size: file.size
      };
    } catch (error) {
      console.error('❌ Local upload error:', error);
      throw new Error('Failed to upload file locally');
    }
  }

  async deleteFile(fileName, folder = 'videos') {
    try {
      const targetDir = folder === 'processed' ? this.processedDir : this.videosDir;
      const filePath = path.join(targetDir, fileName);
      
      if (fs.existsSync(filePath)) {
        await fs.promises.unlink(filePath);
        console.log(`🗑️ File deleted: ${fileName}`);
        return { success: true };
      }
      
      return { success: false, message: 'File not found' };
    } catch (error) {
      console.error('❌ Local delete error:', error);
      throw new Error('Failed to delete file');
    }
  }

  async getFileUrl(fileName, folder = 'videos') {
    return `/uploads/${folder}/${fileName}`;
  }

  async getFileStream(fileName, folder = 'videos') {
    const targetDir = folder === 'processed' ? this.processedDir : this.videosDir;
    const filePath = path.join(targetDir, fileName);
    
    if (!fs.existsSync(filePath)) {
      throw new Error('File not found');
    }
    
    return fs.createReadStream(filePath);
  }

  getStorageInfo() {
    return {
      type: 'local',
      uploadsDir: this.uploadsDir,
      videosDir: this.videosDir,
      processedDir: this.processedDir
    };
  }
}

module.exports = new LocalStorageService();
