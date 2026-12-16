import { useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { ArrowDown, ArrowUp, ImagePlus, Star, Trash2, Upload } from 'lucide-react'
import type { PropertyPhotoReference } from '../../../types/property.types'
import { deletePropertyImage, storePropertyImage } from '../../../services/imageStorage'
import { createLocalId } from '../../../utils/ids'
import { useImagePreviews } from '../../../hooks/useImagePreviews'

const MAX_IMAGES = 8
const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const supportedImageTypes = ['image/jpeg', 'image/png', 'image/webp']

interface ImageUploaderProps {
  images: PropertyPhotoReference[]
  onChange: (images: PropertyPhotoReference[]) => void
}

function ImageUploader({ images, onChange }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isRemoving, setIsRemoving] = useState<string | null>(null)
  const [messages, setMessages] = useState<string[]>([])
  const previews = useImagePreviews(images)

  async function addFiles(fileList: FileList | File[]) {
    if (isUploading) {
      return
    }

    setIsUploading(true)
    setMessages([])
    const accepted: PropertyPhotoReference[] = []
    const nextFingerprints = new Set(images.map((image) => image.fingerprint))
    const errors: string[] = []

    try {
      for (const file of Array.from(fileList)) {
        if (images.length + accepted.length >= MAX_IMAGES) {
          errors.push(`You can add up to ${MAX_IMAGES} property photos.`)
          break
        }
        if (!supportedImageTypes.includes(file.type)) {
          errors.push(`${file.name}: choose a JPEG, PNG, or WEBP image.`)
          continue
        }
        if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
          errors.push(`${file.name}: each photo must be between 1 byte and 5 MB.`)
          continue
        }

        const fingerprint = `${file.name.trim().toLowerCase()}|${file.size}|${file.lastModified}|${file.type}`
        if (nextFingerprints.has(fingerprint)) {
          errors.push(`${file.name}: this photo has already been added.`)
          continue
        }

        const id = createLocalId('photo')
        await storePropertyImage(id, file)
        accepted.push({
          id,
          name: file.name,
          mimeType: file.type,
          size: file.size,
          fingerprint,
        })
        nextFingerprints.add(fingerprint)
      }

      if (accepted.length > 0) {
        onChange([...images, ...accepted])
      }
      setMessages(errors)
    } catch (error) {
      if (accepted.length > 0) {
        onChange([...images, ...accepted])
      }
      const message = error instanceof Error ? error.message : 'Unable to save the selected photo.'
      setMessages([...errors, message])
    } finally {
      setIsUploading(false)
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    if (event.dataTransfer.files.length > 0) {
      void addFiles(event.dataTransfer.files)
    }
  }

  async function removeImage(imageId: string) {
    setIsRemoving(imageId)
    setMessages([])

    try {
      await deletePropertyImage(imageId)
      onChange(images.filter((image) => image.id !== imageId))
    } catch (error) {
      setMessages([error instanceof Error ? error.message : 'Unable to remove this saved photo.'])
    } finally {
      setIsRemoving(null)
    }
  }

  function moveImage(imageId: string, direction: -1 | 1) {
    const index = images.findIndex((image) => image.id === imageId)
    const destination = index + direction

    if (index < 0 || destination < 0 || destination >= images.length) {
      return
    }

    const reordered = [...images]
    const [image] = reordered.splice(index, 1)
    if (image) {
      reordered.splice(destination, 0, image)
      onChange(reordered)
    }
  }

  function setCover(imageId: string) {
    const cover = images.find((image) => image.id === imageId)
    if (cover) {
      onChange([cover, ...images.filter((image) => image.id !== imageId)])
    }
  }

  return (
    <div className="space-y-4">
      <div
        className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-5 py-8 text-center transition hover:border-blue-300 hover:bg-blue-50/40"
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        <input
          aria-label="Choose property photos"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          multiple
          onChange={(event) => {
            if (event.currentTarget.files) {
              void addFiles(event.currentTarget.files)
              event.currentTarget.value = ''
            }
          }}
          ref={inputRef}
          type="file"
        />
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <ImagePlus aria-hidden="true" size={21} />
        </span>
        <p className="mt-3 text-sm font-semibold text-slate-800">Drop property photos here</p>
        <p className="mt-1 text-xs text-slate-500">
          JPEG, PNG, or WEBP · Up to 5 MB each · {images.length}/{MAX_IMAGES} photos
        </p>
        <button
          className="mt-4 inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:text-blue-700 disabled:cursor-wait disabled:opacity-60"
          disabled={isUploading || images.length >= MAX_IMAGES}
          onClick={() => inputRef.current?.click()}
          type="button"
        >
          <Upload aria-hidden="true" size={14} />
          {isUploading ? 'Saving photos…' : 'Browse files'}
        </button>
      </div>

      {previews.isLoading && (
        <p className="text-xs text-slate-500" role="status">Loading saved photo previews…</p>
      )}
      {previews.error && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800" role="alert">
          {previews.error}
        </p>
      )}
      {messages.length > 0 && (
        <ul className="space-y-1 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
          {messages.map((message, index) => <li key={`${message}-${index}`}>{message}</li>)}
        </ul>
      )}

      {images.length > 0 && (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image, index) => (
            <li className="overflow-hidden rounded-xl border border-slate-200 bg-white" key={image.id}>
              <div className="relative aspect-[4/3] bg-slate-100">
                {previews.urls[image.id] ? (
                  <img
                    alt={`${image.name}${index === 0 ? ', cover photo' : ''}`}
                    className="h-full w-full object-cover"
                    src={previews.urls[image.id]}
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                    <ImagePlus aria-hidden="true" size={24} />
                    <span className="max-w-[85%] truncate text-xs">{image.name}</span>
                  </div>
                )}
                {index === 0 && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-slate-950/75 px-2 py-1 text-[10px] font-semibold text-white">
                    <Star aria-hidden="true" size={11} />
                    Cover photo
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 p-2.5">
                <span className="min-w-0 truncate text-xs font-medium text-slate-700" title={image.name}>
                  {image.name}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  {index !== 0 && (
                    <button
                      aria-label={`Set ${image.name} as cover photo`}
                      className="rounded-md p-1.5 text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
                      onClick={() => setCover(image.id)}
                      title="Set as cover"
                      type="button"
                    >
                      <Star aria-hidden="true" size={14} />
                    </button>
                  )}
                  <button
                    aria-label={`Move ${image.name} up`}
                    className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 disabled:opacity-30"
                    disabled={index === 0}
                    onClick={() => moveImage(image.id, -1)}
                    type="button"
                  >
                    <ArrowUp aria-hidden="true" size={14} />
                  </button>
                  <button
                    aria-label={`Move ${image.name} down`}
                    className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 disabled:opacity-30"
                    disabled={index === images.length - 1}
                    onClick={() => moveImage(image.id, 1)}
                    type="button"
                  >
                    <ArrowDown aria-hidden="true" size={14} />
                  </button>
                  <button
                    aria-label={`Remove ${image.name}`}
                    className="rounded-md p-1.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    disabled={isRemoving === image.id}
                    onClick={() => void removeImage(image.id)}
                    type="button"
                  >
                    <Trash2 aria-hidden="true" size={14} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ImageUploader
