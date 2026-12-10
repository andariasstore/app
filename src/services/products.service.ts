import { supabasePublishableKey, supabaseUrl } from '../lib/supabaseClient'
import type {
  Product,
  ProductPagination,
  ProductsApiResponse,
} from '../types/product'

export type ProductServiceErrorCode =
  | 'NETWORK'
  | 'HTTP'
  | 'INVALID_RESPONSE'
  | 'ABORTED'

export class ProductServiceError extends Error {
  code: ProductServiceErrorCode
  status?: number

  constructor(
    message: string,
    code: ProductServiceErrorCode,
    status?: number,
  ) {
    super(message)
    this.name = 'ProductServiceError'
    this.code = code
    this.status = status
  }
}

const PRODUCTS_ENDPOINT = `${supabaseUrl}/functions/v1/app-get-products`
const DEFAULT_PAGE_LIMIT = 500
const REQUEST_TIMEOUT_MS = 15000

function isProductRecord(value: unknown): value is Product {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  const validId =
    typeof record.id === 'number' || typeof record.id === 'string'
  const validTitle = typeof record.title === 'string'
  const validPrice =
    typeof record.price === 'number' || typeof record.price === 'string'
  return validId && validTitle && validPrice
}

export async function fetchProductsPage(options?: {
  limit?: number
  offset?: number
  signal?: AbortSignal
}): Promise<{ products: Product[]; pagination: ProductPagination }> {
  const limit = options?.limit ?? DEFAULT_PAGE_LIMIT
  const offset = options?.offset ?? 0

  const url = new URL(PRODUCTS_ENDPOINT)
  url.searchParams.set('limit', String(limit))
  url.searchParams.set('offset', String(offset))

  const controller = new AbortController()
  const timeoutId = globalThis.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  const externalSignal = options?.signal
  const onExternalAbort = () => controller.abort()
  if (externalSignal) {
    if (externalSignal.aborted) {
      globalThis.clearTimeout(timeoutId)
      throw new ProductServiceError('Permintaan dibatalkan.', 'ABORTED')
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true })
  }

  try {
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        apikey: supabasePublishableKey,
        Accept: 'application/json',
      },
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new ProductServiceError(
        `Gagal memuat katalog produk (HTTP ${response.status}).`,
        'HTTP',
        response.status,
      )
    }

    let payload: unknown
    try {
      payload = await response.json()
    } catch {
      throw new ProductServiceError(
        'Format respons katalog produk tidak valid.',
        'INVALID_RESPONSE',
      )
    }

    if (!payload || typeof payload !== 'object') {
      throw new ProductServiceError(
        'Respons katalog produk kosong atau tidak sesuai.',
        'INVALID_RESPONSE',
      )
    }

    const typedPayload = payload as Partial<ProductsApiResponse>
    if (typedPayload.success === false || !Array.isArray(typedPayload.data)) {
      throw new ProductServiceError(
        typedPayload.error || 'Data produk tidak valid.',
        'INVALID_RESPONSE',
      )
    }

    const products = typedPayload.data.filter(isProductRecord)
    const pagination: ProductPagination = {
      total: typedPayload.pagination?.total ?? products.length,
      limit: typedPayload.pagination?.limit ?? limit,
      offset: typedPayload.pagination?.offset ?? offset,
      has_more: Boolean(typedPayload.pagination?.has_more),
    }

    return { products, pagination }
  } catch (error) {
    if (error instanceof ProductServiceError) {
      throw error
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      if (externalSignal?.aborted) {
        throw new ProductServiceError('Permintaan dibatalkan.', 'ABORTED')
      }
      throw new ProductServiceError(
        'Waktu permintaan ke server produk habis. Silakan coba lagi.',
        'NETWORK',
      )
    }
    throw new ProductServiceError(
      'Tidak dapat terhubung ke server produk. Periksa koneksi internet Anda.',
      'NETWORK',
    )
  } finally {
    globalThis.clearTimeout(timeoutId)
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort)
    }
  }
}

export async function fetchAllProducts(options?: {
  signal?: AbortSignal
}): Promise<{ products: Product[]; pagination: ProductPagination }> {
  const allProducts: Product[] = []
  let offset = 0
  let lastPagination: ProductPagination = {
    total: 0,
    limit: DEFAULT_PAGE_LIMIT,
    offset: 0,
    has_more: false,
  }

  for (let pageIndex = 0; pageIndex < 20; pageIndex += 1) {
    const { products, pagination } = await fetchProductsPage({
      limit: DEFAULT_PAGE_LIMIT,
      offset,
      signal: options?.signal,
    })

    allProducts.push(...products)
    lastPagination = pagination

    if (!pagination.has_more || products.length === 0) {
      break
    }
    offset += pagination.limit
  }

  return {
    products: allProducts,
    pagination: {
      total: lastPagination.total || allProducts.length,
      limit: lastPagination.limit,
      offset: 0,
      has_more: false,
    },
  }
}
