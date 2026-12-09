/**
 * Projects prepared outside the admin panel, waiting for the owner to publish
 * them. The admin panel lists any that are not in the portfolio yet and adds
 * one with a single click (the write needs the owner's signed-in session).
 * A project already added (same id) is no longer offered.
 */
import type { Project } from '../types';
import arafatWebsite from './arafat-website.json';

export const READY_PROJECTS: Project[] = [arafatWebsite as Project];
