/**
 * Projects prepared outside the admin panel, waiting for the owner to publish
 * them with one click in Admin > Projects (the write needs the owner's
 * signed-in session). A prepared project whose id is already in the portfolio
 * is offered as an update, and only until that same revision has been saved.
 */
import type { Project } from '../types';
import ahmadiStore from './ahmadi-store.json';
import arafatWebsite from './arafat-website.json';

export const READY_PROJECTS: Project[] = [ahmadiStore as Project, arafatWebsite as Project];
