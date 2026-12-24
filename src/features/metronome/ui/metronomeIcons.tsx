import { Ellipse, Path } from 'react-native-svg';

import { theme } from '@/shared/theme';
import { Icon, Text, type IconProps } from '@/shared/ui';

export function PlayIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M8 5l11 7-11 7V5Z" fill={theme.colors[props.color ?? 'cream']} />
    </Icon>
  );
}

export function StopIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M6.5 6.5h11v11h-11v-11Z" fill={theme.colors[props.color ?? 'cream']} />
    </Icon>
  );
}

export function MinusIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M5 12h14" />
    </Icon>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M5 12h14M12 5v14" />
    </Icon>
  );
}

export function MinusFiveIcon({ color }: IconProps) {
  return (
    <Text variant="number" color={color}>
      −5
    </Text>
  );
}

export function PlusFiveIcon({ color }: IconProps) {
  return (
    <Text variant="number" color={color}>
      +5
    </Text>
  );
}

export function QuarterNoteIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <NoteHead {...props} />
      <Path d="M14 17V4" />
    </Icon>
  );
}

export function EighthNoteIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <NoteHead {...props} />
      <Path d="M14 17V4c.5 3.5 4.5 3.5 4 8" />
    </Icon>
  );
}

function NoteHead({ color = 'cream' }: IconProps) {
  return <Ellipse cx={10.5} cy={17.5} rx={3.5} ry={2.6} fill={theme.colors[color]} />;
}
