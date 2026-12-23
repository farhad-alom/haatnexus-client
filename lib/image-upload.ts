"use client"

export const MAX_IMAGE_FILE_BYTES = 5 * 1024 * 1024

// Vercel serverless body limit (4.5 MB) এর নিচে রাখার জন্য base64 limit 4 MB রাখা হয়েছে।
const MAX_UPLOAD_DATA_URL_LENGTH = 4 * 1024 * 1024
const MAX_IMAGE_DIMENSION = 1600
const JPEG_QUALITIES = [0.82, 0.72, 0.62, 0.5]

// ফাইলকে base64 data URL হিসেবে পড়া হয়।
function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result)
        return
      }
      reject(new Error("Could not read the selected image."))
    }
    reader.onerror = () => reject(new Error("Could not read the selected image."))
    reader.readAsDataURL(file)
  })
}

// data URL থেকে browser Image object লোড করা হয়।
function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Could not process the selected image."))
    image.src = dataUrl
  })
}

// 5 MB এর নিচের বড় ছবিকে canvas দিয়ে ছোট করে Vercel limit-এর ভেতরে আনা হয়।
async function compressDataUrl(dataUrl: string): Promise<string> {
  const image = await loadImage(dataUrl)
  const scale = Math.min(
    1,
    MAX_IMAGE_DIMENSION / Math.max(image.width, image.height),
  )
  const width = Math.max(1, Math.round(image.width * scale))
  const height = Math.max(1, Math.round(image.height * scale))

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d")
  if (!context) {
    throw new Error("Could not compress the selected image.")
  }

  context.drawImage(image, 0, 0, width, height)

  for (const quality of JPEG_QUALITIES) {
    const compressed = canvas.toDataURL("image/jpeg", quality)
    if (compressed.length <= MAX_UPLOAD_DATA_URL_LENGTH) {
      return compressed
    }
  }

  throw new Error(
    "Image is too large after compression. Please choose a smaller image.",
  )
}

// আপলোডের আগে 5 MB চেক করে এবং দরকার হলে ছবিটি নিরাপদ সাইজে ছোট করা হয়।
export async function prepareImageDataUrl(file: File): Promise<string> {
  if (file.size > MAX_IMAGE_FILE_BYTES) {
    throw new Error("Image size must be under 5 MB.")
  }

  const dataUrl = await readFileAsDataUrl(file)
  if (dataUrl.length <= MAX_UPLOAD_DATA_URL_LENGTH) {
    return dataUrl
  }

  return compressDataUrl(dataUrl)
}
