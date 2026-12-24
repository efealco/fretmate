import { Path } from 'react-native-svg';

import { Icon, type IconProps } from '@/shared/ui';

export function TuningForkIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M8 3v6a4 4 0 0 0 8 0V3M12 13v8" />
    </Icon>
  );
}

export function MetronomeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M9 3h6l4 18H5L9 3ZM6.3 15h11.4M12 15l6-9" />
    </Icon>
  );
}

export function PracticeLogIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M5 5h14v16H5V5ZM5 10h14M9 3v4M15 3v4M9 15.5l2 2 4-4" />
    </Icon>
  );
}
