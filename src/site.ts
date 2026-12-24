/// With Reduce motion nothing starts; the stylesheet already shows each part finished.

import { inject } from "@vercel/analytics";
import { reveal } from "cube-motion";
import { RELEASES } from "./release-manifest.js";
import { startRegister } from "./register.js";
import { startConsent } from "./consent.js";
import { startDock } from "./dock.js";
import { startFilm } from "./film.js";
import { revealHeadline } from "./headline.js";
import { startMacbook } from "./macbook.js";

// Initialize Vercel Web Analytics
inject();

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Touch screens get a highlight only: there is no pointer to spring towards.
const pointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
// Rise stagger from the motion tokens; cube-motion's own reveal default is 60 ms.
const RISE_STAGGER_MS = 70;

// Asks before anything is stored, and loads the tag only after Accept.
startConsent({ measurementId: import.meta.env["VITE_GA_ID"] ?? "" });

// The beta form, where the download button used to be.
const register = document.querySelector<HTMLElement>("#register");
if (register) startRegister(register);

// The footer's current version line. Deliberately not [data-version]:
// the changelog uses that on every release row, and site.js runs there too.
const latest = RELEASES[0];
if (latest) for (const line of document.querySelectorAll("[data-latest-version]")) line.textContent = `Beta ${latest.version}`;

// Both cuts get the same control; only the one its breakpoint shows is visible.
for (const film of document.querySelectorAll<HTMLElement>(".film")) startFilm(film);

const dock = document.querySelector<HTMLElement>("[data-dock]");
if (dock && pointer && !still) startDock(dock);

// On a slow connection the stylesheet has already shown the headline; never scramble it again.
const title = document.querySelector<HTMLElement>("[data-reveal]");
if (title && !still && getComputedStyle(title).visibility === "hidden") revealHeadline(title);

const track = document.querySelector<HTMLElement>("[data-mb-track]");
if (track && !still) startMacbook(track);

if (!still) reveal(".ft", { stagger: RISE_STAGGER_MS });
