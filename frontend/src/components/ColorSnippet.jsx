import { getColorHex } from "../../constants/colors";

export function ColorSnippet({ colors }) {
  const validColors = Array.isArray(colors) ? colors.filter(Boolean) : [];
  const hasMultipleColors = validColors.length >= 1;
  const visibleColors = validColors.slice(0, 3);
  const extraCount = validColors.length - visibleColors.length;

  //requires an parent tag with relative prop
  return (
    <>
      {hasMultipleColors && (
        <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/40 px-1.5 py-1 backdrop-blur-xs">
          {visibleColors.map((colorString, idx) => (
            <span
              key={idx}
              style={{ backgroundColor: getColorHex(colorString) }}
              className="h-6 w-6 lg:h-7 lg:w-7 rounded-full border border-white"
            />
          ))}

          {extraCount > 0 && (
            <span className="pr-0.5 text-[10px] lg:text-xs font-semibold leading-none text-white">
              +{extraCount}
            </span>
          )}
        </div>
      )}
    </>
  );
}
