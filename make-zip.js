const JSZip = require("jszip")
const fs = require("fs")
const path = require("path")

const SKIP = new Set(["node_modules", ".next", ".git", "hostinger-deploy.zip", "make-zip.js"])

async function addDir(zip, dirPath, zipPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })
  for (const entry of entries) {
    if (SKIP.has(entry.name)) continue
    const full = path.join(dirPath, entry.name)
    const zp = zipPath ? `${zipPath}/${entry.name}` : entry.name
    if (entry.isDirectory()) {
      await addDir(zip, full, zp)
    } else {
      const data = fs.readFileSync(full)
      zip.file(zp, data, { unixPermissions: "644", platform: "UNIX" })
    }
  }
}

async function main() {
  const zip = new JSZip()
  await addDir(zip, ".", "")

  const buf = await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
    platform: "UNIX",
  })

  fs.writeFileSync("hostinger-deploy.zip", buf)
  console.log("Created hostinger-deploy.zip:", (buf.length / 1024).toFixed(0), "KB")
}

main().catch(console.error)
