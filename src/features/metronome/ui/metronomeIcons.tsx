import { Path } from 'react-native-svg';

import { Icon, Text, type IconProps } from '@/shared/ui';

export function PlayIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M8 5l11 7-11 7V5Z" />
    </Icon>
  );
}

export function StopIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M6.5 6.5h11v11h-11v-11Z" />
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
