// Landing pages with a folder of their own that Ops can edit: their content in code, shown until a "Site Landing Pages" row
// replaces it. Add a page here once it draws from a content.js (the season layout, or its own, like Meditation Resolution's).
import kali from '@/app/lp/many-faces-of-kali/content';
import medres from '@/app/lp/meditation-resolution/content';
import lrl from '@/app/living-room-lectures/content';

// The Living Room Lectures page (/living-room-lectures, not under /lp/) is one page for every lecture, edited the same way.
export const EDITABLE = { 'many-faces-of-kali': kali, 'meditation-resolution': medres, 'living-room-lectures': lrl };
