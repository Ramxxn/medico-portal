import multer from "multer";

const storage = multer.diskStorage({
    filename:function (req,file,callback) {
        callback(null,file.originalname)
    }
})

const upload = multer({storage})
const articleUpload = multer({ storage, limits: { fileSize: 8 * 1024 * 1024 } })

const uploadArticleImage = (req, res, next) => {
    articleUpload.single('image')(req, res, error => {
        if (!error) return next()
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({ success: false, message: 'Images must be smaller than 8 MB.' })
        }
        console.error(error)
        return res.status(400).json({ success: false, message: 'Unable to process uploaded image.' })
    })
}

export { uploadArticleImage }
export default upload