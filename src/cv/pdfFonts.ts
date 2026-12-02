import { Font } from '@react-pdf/renderer'

// Static TTFs from @expo-google-fonts, not @fontsource: the fontsource latin
// subsets lack Romanian letters (ă ș ț), and react-pdf has no per-glyph
// fallback. The ?url suffix makes Vite always emit a hashed asset file instead
// of inlining it as a data URI.
import inter400Url from '@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf?url'
import inter500Url from '@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf?url'
import inter600Url from '@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf?url'
import fraunces600Url from '@expo-google-fonts/fraunces/600SemiBold/Fraunces_600SemiBold.ttf?url'

// Importing this module registers the fonts as a side effect. Only CvPdf.tsx
// imports it; Jest tests never load it because Jest cannot resolve ?url.
export const PDF_SANS_FAMILY = 'Inter'
export const PDF_SERIF_FAMILY = 'Fraunces'

Font.register({
  family: PDF_SANS_FAMILY,
  fonts: [
    { src: inter400Url, fontWeight: 400 },
    { src: inter500Url, fontWeight: 500 },
    { src: inter600Url, fontWeight: 600 },
  ],
})

Font.register({
  family: PDF_SERIF_FAMILY,
  fonts: [{ src: fraunces600Url, fontWeight: 600 }],
})
