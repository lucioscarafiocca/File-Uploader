const { Router } = require("express")
const indexRouter = Router()
const mainController = require("../controllers/mainController")
const passport = require("passport")
const authMiddleware = require("./authMiddleware")
const multer = require("multer")
const storage = multer.memoryStorage()
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype == "image/png" ||
      file.mimetype == "image/jpg" ||
      file.mimetype == "image/jpeg"
    ) {
      cb(null, true)
    } else {
      cb(null, false)
      return cb(new Error("Only .png, .jpg and .jpeg format allowed!"))
    }
  },
})

indexRouter.get("/", mainController.indexGet)
indexRouter.get("/sign-up", mainController.SignUpGet)
indexRouter.post("/sign-up", mainController.SignUpPost)
indexRouter.get("/log-in", mainController.logInGet)
indexRouter.post(
  "/log-in",
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "log-in",
  })
)
indexRouter.post(
  "/:name/upload-file",
  upload.single("uploaded_file"),
  mainController.StoreFilePost
)
indexRouter.get("/new-folder", mainController.CreateFolderGet)
indexRouter.post("/new-folder", mainController.CreateFolderPost)
indexRouter.get("/update/folder/:name", mainController.UpdateFolderGet)
indexRouter.post("/update/folder", mainController.UpdateFolderPost)
indexRouter.post("/delete/folder/:name", mainController.DeleteFolderPost)
indexRouter.get("/:name/files", mainController.FilesGet)
indexRouter.get("/download/:name", mainController.DownloadGet)
indexRouter.get("/log-out", mainController.logOutGet)
module.exports = indexRouter
