const { body, validationResult } = require("express-validator")
const bcrypt = require("bcryptjs")
const prisma = require("../orm")
const { decode } = require("base64-arraybuffer")
const { createClient } = require("@supabase/supabase-js")
require("dotenv").config()
const supabase = createClient(process.env.PROJECT_URL, process.env.SECRET_KEY)

const alphaErr = "must only contain letters"
const lengthErr = "must contain a maximum of 15 characters"
const numErr = "must only contain numbers"
const passErr = "must be the same"

const validateUser = [
  body("username").trim().isAlpha().withMessage(`Name ${alphaErr}`),
  body("password")
    .trim()
    .isNumeric()
    .withMessage(`Password ${numErr}`)
    .isLength({ max: 15 })
    .withMessage(`Password ${lengthErr}`),
  body("confirmPassword")
    .trim()
    .custom((value, { req }) => {
      return value == req.body.password
    })
    .withMessage(`Passwords ${passErr}`),
]
async function indexGet(req, res) {
  if (req.isAuthenticated()) {
    const folders = await prisma.folder.findMany()
    console.log(folders)
    res.render("index", { auth: true, folders: folders })
  } else {
    res.render("index")
  }
}

function SignUpGet(req, res) {
  res.render("sign-up")
}

const SignUpPost = [
  validateUser,
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).render("sign-up", { errors: errors.array() })
    } else {
      const hashedPassword = await bcrypt.hash(req.body.password, 10)
      await prisma.user.create({
        data: {
          username: req.body.username,
          password: hashedPassword,
        },
      })
      res.redirect("/")
    }
  },
]

async function logInGet(req, res) {
  res.render("log-in")
}

async function StoreFilePost(req, res) {
  const { name } = req.params
  const info = req.body.info
  const fileData = req.file
  const fileBase64 = decode(fileData.buffer.toString("base64"))
  /// finds folder for files to go in
  const id = await prisma.folder.findUnique({
    where: {
      name: name,
    },
    select: {
      id: true,
    },
  })
  //// adds file to bucket in supabase and keeps url
  const bucket = await supabase.storage.from("file uploader storage")
  await bucket.upload(fileData.originalname, fileBase64)
  /// stores data in sql
  await prisma.file.create({
    data: {
      name: info,
      size: fileData.size,
      folderId: id.id,
      url: fileData.originalname,
    },
  })
  res.redirect("/")
}

function CreateFolderGet(req, res) {
  res.render("new-folder")
}

async function CreateFolderPost(req, res) {
  const name = req.body.name
  await prisma.folder.create({
    data: {
      name: name,
    },
  })
  res.redirect("/")
}

async function UpdateFolderGet(req, res) {
  const { name } = req.params
  res.render("updateFolder", { name: name })
}

async function UpdateFolderPost(req, res) {
  const name = req.body.name
  const previousName = req.body.previousName
  await prisma.folder.update({
    where: {
      name: previousName,
    },
    data: {
      name: name,
    },
  })
  res.redirect("/")
}

async function DeleteFolderPost(req, res) {
  const { name } = req.params
  await prisma.folder.delete({
    where: {
      name: name,
    },
  })
  res.redirect("/")
}

async function FilesGet(req, res) {
  const { name } = req.params
  const id = await prisma.folder.findUnique({
    where: {
      name: name,
    },
    select: {
      id: true,
    },
  })
  const files = await prisma.file.findMany({
    where: {
      folderId: id.id,
    },
  })
  res.render("folderFiles", { files: files })
}

async function DownloadGet(req, res) {
  const { name } = req.params
  const bucket = await supabase.storage.from("file uploader storage")
  const imgurl = await prisma.file.findUnique({
    where: {
      name: name,
    },
    select: {
      url: true,
    },
  })
  const url = await bucket.getPublicUrl(imgurl.url)
  console.log(imgurl)
  console.log(url)
  res.redirect(url.data.publicUrl)
}

function logOutGet(req, res) {
  req.logout((err) => {
    if (err) {
      return next(err)
    }
    res.redirect("/")
  })
}
module.exports = {
  indexGet,
  SignUpGet,
  SignUpPost,
  logInGet,
  StoreFilePost,
  CreateFolderGet,
  CreateFolderPost,
  UpdateFolderGet,
  UpdateFolderPost,
  DeleteFolderPost,
  FilesGet,
  DownloadGet,
  logOutGet,
}
