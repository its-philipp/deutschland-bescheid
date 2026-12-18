import type { APIRoute } from 'astro';
import { adsTxt } from '../lib/ads';

/**
 * `/ads.txt` als Endpunkt statt statischer Datei, damit er aus derselben
 * Publisher-ID entsteht wie das Verifizierungs-Meta-Tag, auch vor der Freigabe.
 */
export const GET: APIRoute = () =>
  new Response(adsTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
