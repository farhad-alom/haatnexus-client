"use client"

import Image from "next/image"
import { useState } from "react"
import { ImageOff } from "lucide-react"

interface CatalogImageProps {
  src: string
  alt: string
  sizes: string
}

// বাহিরের image URL যাচাই করে ছবি অথবা fallback দেখানো হয়।
function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === "https:"
  } catch {
    return false
  }
}

// ছবি না থাকলে বা লোড না হলে নিরপেক্ষ placeholder দেখানো হয়।
export function CatalogImage({ src, alt, sizes }: CatalogImageProps) {
  const [hasError, setHasError] = useState(false)

  if (!src || !isHttpUrl(src) || hasError) {
    return (
      <div className="flex size-full items-center justify-center bg-muted text-muted-foreground">
        <ImageOff className="size-8" aria-hidden="true" />
      </div>
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized
      className="object-cover"
      onError={() => setHasError(true)}
    />
  )
}
