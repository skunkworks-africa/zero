# Assurance animation

The homepage plays the approved Creative Claw revision 1 render as local, silent VP9 WebM and H.264 MP4 video. The source composition animates 43,200 particles in three dimensions with a 12-second repeating surface flow. The primary MP4 plays at 60 fps, with a smaller 30 fps WebM fallback. Its UI labels are part of the rendered artwork. Playback is controlled by the adjacent HTML button.

The original 1206 × 782 render was compressed using H.264 CRF 25, yuv420p and fast-start metadata. A VP9 WebM source supports browsers without an H.264 decoder. The first encoded frame supplies the local WebP poster. Media is served from `public/assets/animation/`. There are no runtime third-party media requests.

Playback starts when the model enters the viewport, pauses outside it and while the document is hidden, and honours reduced-motion preferences. Visitors can explicitly play or pause. With JavaScript disabled, native video controls remain available. A failed video displays its poster and an availability message.

Creative Claw project `bc89666c-7488-491a-8d41-f72560642b54`, revision 1, generated 29 November 2026. Final generation cost was 0 credits. The render uses JetBrains Mono and includes minor crease artefacts around the inner ring. It is slightly rounder than the supplied reference.
