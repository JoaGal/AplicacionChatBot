const compact = new Intl.NumberFormat("es-AR", { notation: "compact", maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat("es-AR");

export const formatCompact = (value: number) => compact.format(value);
export const formatNumber = (value: number) => integer.format(value);
export const formatMs = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(1).replace(".", ",")} s` : `${ms} ms`);
