const express = require("express")
const path = require("node:path")
const indexRouter = require("./routes/indexRouter")
const session = require("express-session")
const passport = require("passport")
const { PrismaSessionStore } = require("@quixo3/prisma-session-store")
const prisma = require("./orm")

app = express()
app.set("views", path.join(__dirname, "views"))
app.set("view engine", "ejs")
app.use(express.urlencoded({ extended: true }))

app.use(
  session({
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000, // ms
    },
    secret: "cats",
    resave: false,
    saveUninitialized: false,
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000, //ms
      dbRecordIdIsSessionId: true,
      dbRecordIdFunction: undefined,
    }),
  })
)
require("./config/passport")

app.use(passport.session())

app.use("/", indexRouter)

const PORT = 3000
app.listen(PORT, () => {
  console.log(`My first Express app - listening on port ${PORT}!`)
})
