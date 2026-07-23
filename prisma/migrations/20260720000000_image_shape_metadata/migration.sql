-- Shape metadata for the placeholder library.
--
-- Context: this library exists to stand in for real client photography, which is
-- delivered locally to whichever site needs it and never stored here. Its value is
-- offering placeholders of the same SHAPE as the real thing. It was not doing that:
-- 149 of 152 images were landscape, because the Pexels puller had orientation
-- hard-coded to "landscape", while the actual client set runs 76% portrait and 38%
-- mid-build. Every consuming design system inherited the assumption.
--
-- All columns are nullable or defaulted, so this is backward compatible: existing
-- rows keep working and existing consumers ignoring these fields are unaffected.

ALTER TABLE "images" ADD COLUMN "width" INTEGER;
ALTER TABLE "images" ADD COLUMN "height" INTEGER;

-- landscape (ratio > 1.25) | portrait (< 0.8) | square. Derived from width/height
-- on ingest and stored so the manifest can filter without arithmetic.
ALTER TABLE "images" ADD COLUMN "orientation" TEXT;

-- Where the subject sits; consuming components map this to CSS object-position.
-- CLOSED VOCABULARY: top | center | bottom. Never a percentage.
ALTER TABLE "images" ADD COLUMN "focal" TEXT NOT NULL DEFAULT 'center';

-- finished | in-progress | site-prep
ALTER TABLE "images" ADD COLUMN "stage" TEXT;

-- Filtering by shape is the common read path for consumers.
CREATE INDEX "images_orientation_idx" ON "images"("orientation");
CREATE INDEX "images_stage_idx" ON "images"("stage");
