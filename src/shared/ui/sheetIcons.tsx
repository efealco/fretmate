import { Path } from 'react-native-svg';

import { Icon, type IconProps } from './Icon';

export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <Path d="M5 5l14 14M19 5L5 19" />
    </Icon>
  );
}
