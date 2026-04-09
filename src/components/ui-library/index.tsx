'use client';

/**
 * UI Library
 * A small set of reusable components built on top of shadcn/ui.
 */

import * as React from 'react';
import Link, { type LinkProps } from 'next/link';
import { Button as ShadButton, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch as ShadSwitch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { VariantProps } from 'class-variance-authority';

/* ─────────────────────────── Button ─────────────────────────── */

export interface ButtonProps
  extends React.ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  /** Loading state – shows a spinner and disables interaction */
  loading?: boolean;
}

export function Button({
  variant = 'default',
  size = 'default',
  loading = false,
  disabled,
  children,
  className,
  ...props
}: ButtonProps) {
  return (
    <ShadButton
      variant={variant}
      size={size}
      disabled={disabled || loading}
      className={cn('cursor-pointer', className)}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin size-4 mr-1"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
      )}
      {children}
    </ShadButton>
  );
}

/* ─────────────────────────── LinkButton ─────────────────────── */

export interface LinkButtonProps
  extends Omit<LinkProps, 'className'>, VariantProps<typeof buttonVariants> {
  className?: string;
  children?: React.ReactNode;
  /** Open in a new tab */
  external?: boolean;
}

export function LinkButton({
  variant = 'link',
  size = 'default',
  external = false,
  className,
  children,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      {...props}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className={cn(
        buttonVariants({ variant, size }),
        'cursor-pointer',
        className,
      )}
    >
      {children}
    </Link>
  );
}

/* ─────────────────────────── TextInput ─────────────────────── */

export interface TextInputProps extends Omit<
  React.ComponentProps<'input'>,
  'type'
> {
  /** Visible label rendered above the input */
  label?: string;
  /** Helper / error text rendered below */
  hint?: string;
  error?: boolean;
  /** Render as a password field (masks input) */
  password?: boolean;
}

export function TextInput({
  label,
  hint,
  error,
  password = false,
  id,
  className,
  ...props
}: TextInputProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  return (
    <div className="flex flex-col gap-1.5 min-w-45">
      {label && (
        <Label htmlFor={inputId} className={cn(error && 'text-destructive')}>
          {label}
        </Label>
      )}
      <Input
        id={inputId}
        type={password ? 'password' : 'text'}
        aria-invalid={error}
        className={className}
        {...props}
      />
      {hint && (
        <p
          className={cn(
            'text-xs',
            error ? 'text-destructive' : 'text-muted-foreground',
          )}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

/* ─────────────────────────── NumberInput ─────────────────────── */

export interface NumberInputProps extends Omit<
  React.ComponentProps<'input'>,
  'type'
> {
  label?: string;
  hint?: string;
  error?: boolean;
}

export function NumberInput({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: NumberInputProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  return (
    <div className="flex flex-col gap-1.5 min-w-45">
      {label && (
        <Label htmlFor={inputId} className={cn(error && 'text-destructive')}>
          {label}
        </Label>
      )}
      <Input
        id={inputId}
        type="number"
        aria-invalid={error}
        className={cn(
          '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
          className,
        )}
        {...props}
      />
      {hint && (
        <p
          className={cn(
            'text-xs',
            error ? 'text-destructive' : 'text-muted-foreground',
          )}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

/* ─────────────────────────── Switch ─────────────────────────── */

export interface AppSwitchProps {
  label?: string;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: 'sm' | 'default';
  id?: string;
  disabled?: boolean;
  className?: string;
}

export function AppSwitch({
  label,
  description,
  checked,
  defaultChecked,
  onCheckedChange,
  size = 'default',
  id,
  disabled,
  className,
}: AppSwitchProps) {
  const generatedId = React.useId();
  const switchId = id ?? generatedId;
  return (
    <div className="flex items-start gap-3">
      <ShadSwitch
        id={switchId}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
        size={size}
        disabled={disabled}
        className={className}
      />
      {(label || description) && (
        <div className="flex flex-col gap-0.5">
          {label && (
            <Label htmlFor={switchId} className="leading-none cursor-pointer">
              {label}
            </Label>
          )}
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────── Select ─────────────────────────── */

export interface SelectProps extends Omit<
  React.ComponentProps<'select'>,
  'children'
> {
  label?: string;
  hint?: string;
  error?: boolean;
  placeholder?: string;
  options: Array<{ value: string; label: string }>;
}

export function Select({
  label,
  hint,
  error,
  placeholder,
  options,
  id,
  className,
  ...props
}: SelectProps) {
  const generatedId = React.useId();
  const selectId = id ?? generatedId;
  return (
    <div className="flex flex-col gap-1.5 min-w-45">
      {label && (
        <Label htmlFor={selectId} className={cn(error && 'text-destructive')}>
          {label}
        </Label>
      )}
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={error}
          className={cn(
            'h-11 w-full min-w-0 appearance-none rounded-lg border border-input bg-transparent pl-5 pr-10 py-3 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30 [&>option]:bg-background [&>option]:text-foreground md:text-sm',
            error &&
              'border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20',
            className,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <svg
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      {hint && (
        <p
          className={cn(
            'text-xs',
            error ? 'text-destructive' : 'text-muted-foreground',
          )}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

/* ─────────────────────────── DateInput ─────────────────────────── */

export interface DateInputProps extends Omit<
  React.ComponentProps<'input'>,
  'type'
> {
  label?: string;
  hint?: string;
  error?: boolean;
}

export function DateInput({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: DateInputProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  return (
    <div className="flex flex-col gap-1.5 min-w-45">
      {label && (
        <Label htmlFor={inputId} className={cn(error && 'text-destructive')}>
          {label}
        </Label>
      )}
      <Input
        id={inputId}
        type="date"
        aria-invalid={error}
        className={cn(error && 'border-destructive', className)}
        {...props}
      />
      {hint && (
        <p
          className={cn(
            'text-xs',
            error ? 'text-destructive' : 'text-muted-foreground',
          )}
        >
          {hint}
        </p>
      )}
    </div>
  );
}
