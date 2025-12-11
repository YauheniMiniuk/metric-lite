import React from 'react';
import styles from './Button.module.css';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost';
}

export const Button = ({ children, variant = 'primary', className, ...props }: ButtonProps) => {
  return (
    <button className={`${styles.btn} ${styles[variant]} ${className || ''}`} {...props}>
      {children}
    </button>
  );
};