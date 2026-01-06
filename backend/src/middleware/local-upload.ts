import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../uploads/avatars');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `avatar-${uniqueSuffix}${ext}`);
    }
});

// File filter
const fileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(`File type ${file.mimetype} not allowed`));
    }
};

// Configure multer
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
    },
    fileFilter: fileFilter
});

// Single file upload middleware
export const uploadSingleAvatar = upload.single('file');

// Middleware to add file URL to request
export const processAvatarUpload = (req: Request, res: Response, next: NextFunction): void => {
    try {
        if (!req.file) {
            res.status(400).json({
                error: 'No file uploaded',
                code: 'NO_FILE'
            });
            return;
        }

        // Construct file URL
        const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3001}`;
        const fileUrl = `${baseUrl}/uploads/avatars/${req.file.filename}`;

        // Add to request body for controller
        req.body.avatarUrl = fileUrl;
        req.body.avatarPath = req.file.path;

        next();
    } catch (error) {
        console.error('Process avatar upload error:', error);
        res.status(500).json({
            error: 'Failed to process uploaded file',
            code: 'PROCESS_FAILED'
        });
    }
};

// Error handling middleware
export const handleUploadError = (
    error: any,
    _req: Request,
    res: Response,
    next: NextFunction
) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                error: 'File too large (max 5MB)',
                code: 'FILE_TOO_LARGE'
            });
        }
    }

    if (error.message && error.message.includes('File type') && error.message.includes('not allowed')) {
        return res.status(400).json({
            error: error.message,
            allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
            code: 'INVALID_FILE_TYPE'
        });
    }

    return next(error);
};
