import { z } from 'zod';
import { insertPublicMessageSchema, publicMessages, dramas, episodes } from './schema';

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
  dramabox: {
    vip: { method: 'GET' as const, path: '/api/dramabox/vip', responses: { 200: z.array(z.custom<typeof dramas.$inferSelect>()) } },
    dubIndo: { method: 'GET' as const, path: '/api/dramabox/dubindo', responses: { 200: z.array(z.custom<typeof dramas.$inferSelect>()) } },
    random: { method: 'GET' as const, path: '/api/dramabox/randomdrama', responses: { 200: z.custom<typeof dramas.$inferSelect>() } },
    forYou: { method: 'GET' as const, path: '/api/dramabox/foryou', responses: { 200: z.array(z.custom<typeof dramas.$inferSelect>()) } },
    latest: { method: 'GET' as const, path: '/api/dramabox/latest', responses: { 200: z.array(z.custom<typeof dramas.$inferSelect>()) } },
    trending: { method: 'GET' as const, path: '/api/dramabox/trending', responses: { 200: z.array(z.custom<typeof dramas.$inferSelect>()) } },
    popularSearch: { method: 'GET' as const, path: '/api/dramabox/populersearch', responses: { 200: z.array(z.custom<typeof dramas.$inferSelect>()) } },
    search: { 
      method: 'GET' as const, 
      path: '/api/dramabox/search', 
      input: z.object({ q: z.string() }),
      responses: { 200: z.array(z.custom<typeof dramas.$inferSelect>()) } 
    },
    detail: { 
      method: 'GET' as const, 
      path: '/api/dramabox/detail', 
      input: z.object({ id: z.string() }),
      responses: { 200: z.custom<typeof dramas.$inferSelect & { episodes: (typeof episodes.$inferSelect)[] }>(), 404: errorSchemas.notFound } 
    },
    allEpisodes: { 
      method: 'GET' as const, 
      path: '/api/dramabox/allepisode', 
      input: z.object({ dramaId: z.string() }),
      responses: { 200: z.array(z.custom<typeof episodes.$inferSelect>()) } 
    },
    stats: { 
      method: 'GET' as const, 
      path: '/api/dramabox/stats', 
      responses: { 200: z.object({ totalDramas: z.number(), totalEpisodes: z.number(), dramasWithEpisodes: z.number() }) } 
    },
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
