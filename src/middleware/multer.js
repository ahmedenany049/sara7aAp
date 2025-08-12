import multer from "multer"
import fs from "fs"


export const allowedExtensions={
    image:["image/png","image/jpg","image/jpeg"],
    video:["video/mp4"]
}

export const Multerlocal = ({ customPath = "generals", customExtensions = [] } = {}) => {
    const fullPath = `uploads/${customPath}`;
    if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
    }

    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, fullPath);
        },
        filename: function (req, file, cb) {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            cb(null, uniqueSuffix + '-' + file.originalname); 
        }
    });

    function fileFilter(req, file, cb) {
        if (!customExtensions.includes(file.mimetype)) {
            return cb(new Error('invalid file'), false); 
        }
        cb(null, true);
    }

    const upload = multer({ storage, fileFilter });
    return upload;
};



export const Multerhost = ({ customExtensions = [] } = {}) => {
    const storage = multer.diskStorage({})

    function fileFilter(req, file, cb) {
        
        if (!customExtensions.includes(file.mimetype)) {
            return cb(new Error('invalid file'), false); 
        }
        cb(null, true);
    }

    const upload = multer({ storage, fileFilter });
    return upload;
};
