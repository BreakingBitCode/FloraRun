import type { APIRoute } from "astro";
import { eventCalendar } from "../lib/calendar";

// Written to dist/florarun-2027.ics at build time.
export const GET: APIRoute = ({ site }) => new Response(eventCalendar(site!));
