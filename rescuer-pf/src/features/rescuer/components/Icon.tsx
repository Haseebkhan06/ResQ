import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { StyleProp, TextStyle } from 'react-native';

type Props = { name: ComponentProps<typeof Ionicons>['name']; size?: number; color?: string; style?: StyleProp<TextStyle> };

export default function Icon({ name, size = 20, color = '#17233C', style }: Props) {
  return <Ionicons name={name} size={size} color={color} style={style} />;
}
