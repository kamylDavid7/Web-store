import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import multer from "multer"
import { v2 as cloudinary } from "cloudinary"

dotenv.config()

const app = express()

app.use(
  cors({
    origin: "http://localhost:5173",
  })
)

app.use(express.json())

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

const storage = multer.memoryStorage()

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
})

app.get("/", (req, res) => {
  res.send("Backend SAY funcionando")
})

app.get("/api/test-cloudinary", (req, res) => {
  res.json({
    cloudName: process.env.CLOUDINARY_CLOUD_NAME ? "OK" : "FALTA",
    apiKey: process.env.CLOUDINARY_API_KEY ? "OK" : "FALTA",
    apiSecret: process.env.CLOUDINARY_API_SECRET ? "OK" : "FALTA",
  })
})

app.post("/api/upload", upload.single("image"), async (req, res) => {
  try {
    console.log("Archivo recibido:", req.file?.originalname)

    if (!req.file) {
      return res.status(400).json({
        message: "No se recibió ninguna imagen",
      })
    }

    const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`

    const result = await cloudinary.uploader.upload(base64Image, {
      folder: "say_products",
    })

    console.log("Imagen subida:", result.secure_url)

    res.json({
      imageUrl: result.secure_url,
    })
  } catch (error) {
    console.log("ERROR CLOUDINARY:", error)

    res.status(500).json({
      message: "Error subiendo imagen",
      error: error.message,
    })
  }
})

const PORT = process.env.PORT || 5001

app.listen(PORT, () => {
  console.log(`Servidor SAY corriendo en puerto ${PORT}`)
})