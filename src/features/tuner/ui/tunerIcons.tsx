import { Path } from 'react-native-svg';

import { Icon, type IconProps } from '@/shared/ui';

export function ArrowUpIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M12 20V4M5 11l7-7 7 7" />
    </Icon>
  );
}

export function ArrowDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M12 4v16M5 13l7 7 7-7" />
    </Icon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M4 12.5l5.5 5.5L20 6.5" />
    </Icon>
  );
}

export function MicrophoneIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </Icon>
  );
}

export function StopIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M7 7h10v10H7V7Z" />
    </Icon>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M5 9l7 7 7-7" />
    </Icon>
  );
}
