export type ColorVariant = 'purple' | 'blue' | 'pink' | 'teal' | 'white';
export type SizeVariant = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type { PortalType } from './database';

export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}
