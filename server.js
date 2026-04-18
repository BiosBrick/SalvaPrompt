const { createServer } = require("http")
const { parse } = require("url")
const next = require("next")
const fs = require("fs")

process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION:", err)
  process.exit(1)
})

process.on("unhandledRejection", (reason) => {
  console.error("UNHANDLED REJECTION:", reason)
  process.exit(1)
})

if (!fs.existsSync(".next/BUILD_ID")) {
  console.error("ERROR: .next not found - build missing")
  process.exit(1)
}

const dev = false
const port = process.env.PORT || 3000
const app = next({ dev })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  createServer((req, res) => {
    const parsedUrl = parse(req.url, true)
    handle(req, res, parsedUrl)
  }).listen(port, () => {
    console.log(`> Ready on port ${port}`)
  })
}).catch(err => {
  console.error("PREPARE FAILED:", err)
  process.exit(1)
})
