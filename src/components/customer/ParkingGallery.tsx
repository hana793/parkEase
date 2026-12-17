import { useState } from 'react'
import { ImageOff } from 'lucide-react'
import type { ParkingImage } from '../../types/customer.types'

interface ParkingGalleryProps {
  images: ParkingImage[]
}

function ParkingGallery({ images }: ParkingGalleryProps) {
  const [failedSources, setFailedSources] = useState<Set<string>>(() => new Set())

  function handleImageError(source: string) {
    setFailedSources((currentSources) => {
      if (currentSources.has(source)) {
        return currentSources
      }

      return new Set(currentSources).add(source)
    })
  }

  if (images.length === 0) {
    return (
      <div className="flex aspect-[16/9] flex-col items-center justify-center gap-2 rounded-2xl bg-slate-100 p-6 text-center text-sm text-slate-500">
        <ImageOff aria-hidden="true" size={24} />
        <p>No parking photos are available.</p>
      </div>
    )
  }

  return (
    <div aria-label="Parking photos" className="grid gap-3 sm:grid-cols-2">
      {images.map((image, index) => {
        const isMainImage = index === 0
        const hasMultipleImages = images.length > 1
        const imageFailed = failedSources.has(image.src)
        const imageClassName = hasMultipleImages && isMainImage
          ? 'aspect-[16/9] sm:row-span-2 sm:aspect-auto sm:min-h-[22rem]'
          : hasMultipleImages
            ? 'aspect-[16/9] sm:aspect-auto sm:min-h-[10.75rem]'
            : 'aspect-[16/9] sm:aspect-[2/1]'

        return (
          <div
            className={`overflow-hidden rounded-xl bg-slate-100 ${imageClassName}`}
            key={`${image.src}-${index}`}
          >
            {imageFailed ? (
              <div
                aria-label={`${image.alt} unavailable`}
                className="flex h-full min-h-48 flex-col items-center justify-center gap-2 p-6 text-center text-sm text-slate-500"
                role="img"
              >
                <ImageOff aria-hidden="true" size={24} />
                <span>Photo unavailable</span>
              </div>
            ) : (
              <img
                alt={image.alt}
                className="h-full w-full object-cover"
                loading={isMainImage ? 'eager' : 'lazy'}
                onError={() => handleImageError(image.src)}
                src={image.src}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default ParkingGallery
