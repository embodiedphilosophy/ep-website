// Landing pages with a folder of their own that Ops can edit: their content in code, shown until a "Site Landing Pages" row
// replaces it. Add a page here once it draws from a content.js (the season layout, or its own, like Meditation Resolution's).
import kali from '@/app/lp/many-faces-of-kali/content';
import medres from '@/app/lp/meditation-resolution/content';
import lrl from '@/app/living-room-lectures/content';
import ws from '@/app/wisdom-school/content';

// The Living Room Lectures and Wisdom School pages (not under /lp/) are one page each for a whole strand, edited the same way.
export const EDITABLE = { 'many-faces-of-kali': kali, 'meditation-resolution': medres, 'living-room-lectures': lrl, 'wisdom-school': ws };
