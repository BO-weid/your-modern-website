

## Problem

After submitting the brochure form, `window.open('/brochures/filename.pdf', '_blank')` opens a new tab. Most PDF files are missing from `public/brochures/` (only the two programme-officiel files exist), so the new tab shows a 404 page instead of downloading the PDF.

The success state ("Brochure envoyée!") does render on the original tab, but the user sees the 404 in the new tab that opened.

## Solution

**Remove the `window.open` call** from `BrochureRequestForm.tsx`. The brochures are already sent by email via the `send-brochure` edge function, so there's no need to also try to open the PDF directly. This eliminates the 404 and leaves users on the success screen telling them to check their email.

## Technical Details

**File: `src/components/BrochureRequestForm.tsx`** (lines 141-144)
- Remove the block that calls `window.open(`${STORAGE_URL}/${filename}`, '_blank')`.
- The `BROCHURE_FILES` constant and `STORAGE_URL` constant can also be removed as they become unused.

This is a 1-file, ~10-line change.

