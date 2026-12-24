import { Path } from 'react-native-svg';

import { Icon, type IconProps } from '@/shared/ui';

export function PlayIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M8 5v14l11-7L8 5Z" />
    </Icon>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M9 5v14M15 5v14" />
    </Icon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="m5 12.5 4.5 4.5L19 7.5" />
    </Icon>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5" />
    </Icon>
  );
}

export function UndoIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10H9" />
    </Icon>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M12 6v12M6 12h12" />
    </Icon>
  );
}

export function MinusIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M6 12h12" />
    </Icon>
  );
}

export function FlameIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M12 3c.5 3.5 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2 1-3.5 2-4.5.3 1.5 1 2.3 2 2.5C10 8.5 10.5 5.5 12 3Z" />
    </Icon>
  );
}

/** The dashed line that marks the goal in the week. */
export function GoalLineIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M2 12h4M10 12h4M18 12h4" />
    </Icon>
  );
}
