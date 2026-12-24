import { theme, type ColorName } from './theme';

const HEX_COLOR = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/;

/** A theme colour made translucent. `line` is translucent already and stays as it is. */
export function withAlpha(color: ColorName, alpha: number): string {
  const value = theme.colors[color];
  const channels = HEX_COLOR.exec(value);
  if (!channels) return value;
  const [red, green, blue] = channels.slice(1).map((channel) => Number.parseInt(channel, 16));
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}
