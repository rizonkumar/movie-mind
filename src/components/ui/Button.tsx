import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { buttonClass, type ButtonSize, type ButtonVariant } from './buttonStyles';
import { Icon, type IconSvgElement } from './Icon';

interface Common {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconSvgElement;
  iconEnd?: IconSvgElement;
  children?: ReactNode;
}

function Content({ icon, iconEnd, children, size }: Common) {
  const iconSize = size === 'sm' || size === 'iconSm' ? 18 : 20;
  return (
    <>
      {icon && <Icon icon={icon} size={iconSize} />}
      {children}
      {iconEnd && <Icon icon={iconEnd} size={iconSize} />}
    </>
  );
}

export function Button({
  variant,
  size,
  icon,
  iconEnd,
  children,
  className,
  type = 'button',
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      <Content icon={icon} iconEnd={iconEnd} size={size}>
        {children}
      </Content>
    </button>
  );
}

export function ButtonLink({ variant, size, icon, iconEnd, children, className, ...rest }: Common & LinkProps) {
  return (
    <Link className={buttonClass(variant, size, typeof className === 'string' ? className : undefined)} {...rest}>
      <Content icon={icon} iconEnd={iconEnd} size={size}>
        {children}
      </Content>
    </Link>
  );
}
