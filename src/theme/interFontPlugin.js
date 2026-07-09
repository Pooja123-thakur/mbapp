/**
 * Maps Tailwind font-weight utilities to Inter font files.
 * Android cannot synthesize bold from Inter_400Regular — mismatched
 * fontFamily + fontWeight often renders blank text after Fast Refresh.
 */
function interFontPlugin({ addUtilities }) {
  addUtilities({
    '.font-normal': {
      fontFamily: 'Inter_400Regular',
      fontWeight: 'normal',
    },
    '.font-medium': {
      fontFamily: 'Inter_500Medium',
      fontWeight: 'normal',
    },
    '.font-semibold': {
      fontFamily: 'Inter_600SemiBold',
      fontWeight: 'normal',
    },
    '.font-bold': {
      fontFamily: 'Inter_700Bold',
      fontWeight: 'normal',
    },
  });
}

module.exports = { interFontPlugin };
