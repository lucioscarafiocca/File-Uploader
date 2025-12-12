function isUser(req, res, next) {
  if (req.isAuthenticated()) {
    next()
  } else {
    res.redirect("/")
  }
}

module.exports = {
  isUser,
}
