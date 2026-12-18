import Image from 'next/image'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Media, Page } from '@/payload-types'

type HomeBlock = Extract<Page['layout'][number], { blockType: 'home' }>
type BannerData = NonNullable<HomeBlock['banner']>

export function Banner({ banner }: { banner: BannerData }) {
  const { text, url, image } = banner
  // image може бути лише id (number), якщо запит зроблено з depth: 0
  const media = image && typeof image === 'object' ? (image as Media) : null

  if (!text && !media?.url) return null

  const content = (
    <div className="relative w-full overflow-hidden rounded-md">
      {media?.url && (
        <Image
          src={media.url}
          alt={media.alt || ''}
          width={media.width ?? 1200}
          height={media.height ?? 400}
          sizes="100vw"
          className="w-full h-auto object-cover"
          priority
        />
      )}
      {text && (
        <RichText
          data={text}
          className={
            media?.url
              ? 'absolute top-1/2 text-balance text-white text-lg p-8 lg:text-5xl max-w-3/5 lg:max-w-1/2 -translate-y-1/2 lg:leading-22 font-bold'
              : 'bg-[green] text-white p-4 text-4xl rounded-md'
          }
        />
      )}
    </div>
  )

  if (!url) return content

  const withLink = (
    <a href={`tel:${url}`} className="block">
      {content}
    </a>
  )
  return withLink
}
