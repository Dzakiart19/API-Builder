import { z } from 'zod';
import { insertPublicMessageSchema, publicMessages } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
};

export const api = {
  publicMessages: {
    list: { method: 'GET' as const, path: '/api/public/messages', responses: { 200: z.array(z.custom<typeof publicMessages.$inferSelect>()) } },
    create: { method: 'POST' as const, path: '/api/public/messages', input: insertPublicMessageSchema, responses: { 201: z.custom<typeof publicMessages.$inferSelect>(), 400: errorSchemas.validation } },
  },
  youtube: {
    downloadVideo: { method: 'GET' as const, path: '/api/youtube/download-video', input: z.object({ url: z.string() }), responses: { 200: z.any(), 400: errorSchemas.validation } },
    downloadAudio: { method: 'GET' as const, path: '/api/youtube/download-audio', input: z.object({ url: z.string() }), responses: { 200: z.any(), 400: errorSchemas.validation } },
    info: { method: 'GET' as const, path: '/api/youtube/info', input: z.object({ url: z.string() }), responses: { 200: z.object({ title: z.string(), duration: z.number(), thumbnail: z.string() }) } },
  },
  tiktok: {
    downloadVideo: { method: 'GET' as const, path: '/api/tiktok/download-video', input: z.object({ url: z.string() }), responses: { 200: z.any(), 400: errorSchemas.validation } },
    downloadAudio: { method: 'GET' as const, path: '/api/tiktok/download-audio', input: z.object({ url: z.string() }), responses: { 200: z.any(), 400: errorSchemas.validation } },
    info: { method: 'GET' as const, path: '/api/tiktok/info', input: z.object({ url: z.string() }), responses: { 200: z.object({ title: z.string(), duration: z.number(), thumbnail: z.string() }) } },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
