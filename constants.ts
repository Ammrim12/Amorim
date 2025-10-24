import { Resolution } from './types';

export const RESOLUTIONS: Record<string, Resolution> = {
  youtube_thumbnail: { name: 'YouTube Thumbnail', width: 1280, height: 720, ratio: '16:9' },
  instagram_post: { name: 'Instagram Post', width: 1080, height: 1080, ratio: '1:1' },
  instagram_story: { name: 'Instagram Story/Reel', width: 1080, height: 1920, ratio: '9:16' },
  tiktok: { name: 'TikTok', width: 1080, height: 1920, ratio: '9:16' },
  facebook_post: { name: 'Facebook Post', width: 1200, height: 630, ratio: '1.91:1' },
  twitter_x_post: { name: 'Twitter/X Post', width: 1200, height: 675, ratio: '16:9' },
  linkedin_banner: { name: 'LinkedIn Banner', width: 1128, height: 191, ratio: '5.91:1' },
  pinterest_pin: { name: 'Pinterest Pin', width: 1000, height: 1500, ratio: '2:3' },
};
