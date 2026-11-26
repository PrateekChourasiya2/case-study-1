const express = require('express');
const userMiddleware = require('../middleware/userMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { validateRequest, updateFileSchema } = require('../middleware/validateMiddleware');
const {
    uploadFile,
    getAllFiles,
    getFileById,
    downloadFile,
    updateFile,
    deleteFile
} = require('../controllers/fileController');

const fileRouter = express.Router();

fileRouter.use(userMiddleware); // All file routes require user authentication
fileRouter.post('/upload', upload.single('file'), uploadFile); // Upload a file (multipart/form-data with field 'file')
fileRouter.get('/all', getAllFiles); // Get all files with query param filters (?image=true, ?pdf=true, ?doc=true, ?ppt=true, ?size=50, ?search=...)
fileRouter.get('/:id', getFileById); // View metadata for a single file by ID
fileRouter.get('/:id/download', downloadFile); // Download physical file from disk
fileRouter.put('/:id', upload.single('file'), validateRequest(updateFileSchema), updateFile); // Update file display name and/or replace physical fill
fileRouter.delete('/:id', deleteFile); // Delete file metadata and remove from disk

module.exports = fileRouter;