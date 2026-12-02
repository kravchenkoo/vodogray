import { NextResponse, type NextRequest } from 'next/server'
import { defaultLocale } from '@/constants/locales'
import { i18n } from '@/i18n-config'

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const ua = (request.headers.get('user-agent') || '').toLowerCase()

  // =============================
  // 🚨 1. Basic Bot Protection
  // =============================

  const blockedAgents = [
    'curl',
    'wget',
    'python',
    'scrapy',
    'httpclient',
    'bot',
    'crawler',
    'spider',
    'scraper',
    'axios',
    'go-http-client',
  ]

  // Легітимні боти: пошук, Google Ads, прев'ю посилань у месенджерах/соцмережах.
  // Їх НЕ можна блокувати, інакше Google Ads відхиляє оголошення (HTTP 403),
  // а сайт випадає з пошуку.
  const allowedBots = [
    'googlebot',
    'adsbot-google', // перевірка цільових сторінок Google Ads (вкл. AdsBot-Google-Mobile)
    'mediapartners-google',
    'google-inspectiontool',
    'googleother',
    'storebot-google',
    'apis-google',
    'feedfetcher-google',
    'google-read-aloud',
    'bingbot',
    'adidxbot', // Microsoft Ads
    'applebot',
    'duckduckbot',
    'yandex',
    'facebookexternalhit',
    'facebookcatalog',
    'meta-externalagent',
    'twitterbot',
    'linkedinbot',
    'telegrambot',
    'whatsapp',
    'viber',
    'slackbot',
    'discordbot',
  ]

  const isAllowedBot = allowedBots.some((bot) => ua.includes(bot))
  const isBlockedUA = !isAllowedBot && (!ua || blockedAgents.some((agent) => ua.includes(agent)))

  if (isBlockedUA) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  // =============================
  // 🚨 2. Prevent Cache Bypass on Static Files
  // =============================

  const isStaticFile = /\.(png|jpg|jpeg|svg|css|js|webp|ico)$/i.test(pathname)

  if (isStaticFile && search) {
    // Block static file requests with query params
    return new NextResponse('Forbidden', { status: 403 })
  }

  // =============================
  // Skip middleware for static assets & internal routes
  // =============================

  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.startsWith('/admin') ||
    pathname.includes('/api')
  ) {
    return NextResponse.next()
  }

  // =============================
  // 🌍 Your i18n Logic (unchanged)
  // =============================

  if (pathname.startsWith(`/${defaultLocale}/`) || pathname === `/${defaultLocale}`) {
    return NextResponse.redirect(
      new URL(
        pathname.replace(`/${defaultLocale}`, pathname === `/${defaultLocale}` ? '/' : ''),
        request.url,
      ),
    )
  }

  const pathnameIsMissingLocale = i18n.locales.every(
    (locale) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`,
  )

  if (pathnameIsMissingLocale) {
    return NextResponse.rewrite(new URL(`/${defaultLocale}${pathname}`, request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next|.*\\..*).*)'],
}
