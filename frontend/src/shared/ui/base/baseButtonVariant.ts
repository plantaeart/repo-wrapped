export const BaseButtonVariant = { PRIMARY: 'primary', GHOST: 'ghost', ICON: 'icon' } as const;
export type BaseButtonVariant = (typeof BaseButtonVariant)[keyof typeof BaseButtonVariant];
