import { useEffect, useMemo, useState } from 'react'
import type { PropertyPhotoReference } from '../types/property.types'
import { getPropertyImage } from '../services/imageStorage'

interface ImagePreviews {
  urls: Record<string, string>
  isLoading: boolean
  error: string | null
}

export function useImagePreviews(images: PropertyPhotoReference[]): ImagePreviews {
  const imageIds = useMemo(() => images.map((image) => image.id).join('|'), [images])
  const [urls, setUrls] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const objectUrls: string[] = []
    const ids = imageIds ? imageIds.split('|') : []

    if (ids.length === 0) {
      return () => {
        active = false
      }
    }

    async function loadPreviews() {
      setError(null)
      setIsLoading(true)
      try {
        const entries = await Promise.all(ids.map(async (id) => {
          const blob = await getPropertyImage(id)
          if (!blob) {
            throw new Error('A saved photo could not be found in browser image storage.')
          }

          const url = URL.createObjectURL(blob)
          objectUrls.push(url)
          return [id, url] as const
        }))

        if (active) {
          setUrls(Object.fromEntries(entries))
        }
      } catch (loadError) {
        objectUrls.forEach((url) => URL.revokeObjectURL(url))
        objectUrls.length = 0
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load saved photos.')
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    void Promise.resolve().then(loadPreviews)

    return () => {
      active = false
      objectUrls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [imageIds])

  return {
    urls: imageIds ? urls : {},
    isLoading: imageIds ? isLoading : false,
    error: imageIds ? error : null,
  }
}
