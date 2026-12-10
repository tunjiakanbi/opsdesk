import Box from "@mui/material/Box";

/** The OpsDesk mark: a stacked-layers glyph on a rounded tile. `inverse` = white tile, primary glyph. */
export default function LogoMark({ size = 32, inverse = false }: { size?: number; inverse?: boolean }) {
  const glyph = Math.round(size * 0.56);
  return (
    <Box
      aria-hidden
      sx={{
        width: size,
        height: size,
        borderRadius: `${size / 4}px`,
        bgcolor: inverse ? "common.white" : "primary.main",
        color: inverse ? "primary.main" : "primary.contrastText",
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
      }}
    >
      <svg width={glyph} height={glyph} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" />
        <path d="m3 12 9 4.5 9-4.5" />
        <path d="m3 16.5 9 4.5 9-4.5" />
      </svg>
    </Box>
  );
}
