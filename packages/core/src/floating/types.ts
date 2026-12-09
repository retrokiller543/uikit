/** Edge of the anchor a layer is placed against. */
export type FloatingSide = 'top' | 'right' | 'bottom' | 'left';
/** Diagonal placement: outside the named corner of the anchor, touching neither axis centre. */
export type FloatingCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
/** A side or a corner placement relative to the anchor. */
export type FloatingPlacement = FloatingSide | FloatingCorner;
