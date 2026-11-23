'use client'

import { useId } from 'react'
import type { Numeric, Option } from '@/lib/playbook-schema'

export const border = '1px solid rgba(227,217,189,0.12)'
export const borderStrong = '1px solid rgba(227,217,189,0.28)'

/* ── Shared chrome ────────────────────────────────────────────────────── */

export function Label({
  children,
  help,
  htmlFor,
  optional,
}: {
  children: React.ReactNode
  help?: string
  htmlFor?: string
  optional?: boolean
}) {
  return (
    <>
      <label
        htmlFor={htmlFor}
        className="block font-fraunces font-normal text-birch"
        style={{ fontSize: '1.0625rem', lineHeight: 1.6 }}
      >
        {children}
        {optional && (
          <span className="font-inter" style={{ fontSize: '11px', opacity: 0.4 }}>
            {'  '}optional
          </span>
        )}
      </label>
      {help && (
        <p className="font-inter text-birch mt-2" style={{ fontSize: '12.5px', lineHeight: 1.6, opacity: 0.5 }}>
          {help}
        </p>
      )}
    </>
  )
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="font-inter font-medium uppercase tracking-label"
      style={{ fontSize: '11px', opacity: 0.55 }}
    >
      {children}
    </p>
  )
}

const fieldBase: React.CSSProperties = {
  width: '100%',
  background: 'rgba(227,217,189,0.03)',
  border,
  color: 'var(--birch)',
  padding: '0.75rem 0.9rem',
  fontSize: '1rem',
  lineHeight: 1.6,
  borderRadius: 0,
}

/* ── Textarea ─────────────────────────────────────────────────────────── */

export function TextArea({
  label,
  help,
  value,
  onChange,
  optional,
  rows = 3,
  maxLength = 4000,
}: {
  label: string
  help?: string
  value: string
  onChange: (v: string) => void
  optional?: boolean
  rows?: number
  maxLength?: number
}) {
  const id = useId()
  return (
    <div>
      <Label htmlFor={id} help={help} optional={optional}>
        {label}
      </Label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        className="font-fraunces mt-4 playbook-field"
        style={{ ...fieldBase, resize: 'vertical' }}
      />
    </div>
  )
}

/* ── Short text ───────────────────────────────────────────────────────── */

export function TextInput({
  label,
  help,
  value,
  onChange,
  placeholder,
  type = 'text',
  maxLength = 600,
}: {
  label: string
  help?: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
  maxLength?: number
}) {
  const id = useId()
  return (
    <div>
      <Label htmlFor={id} help={help}>
        {label}
      </Label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        className="font-fraunces mt-4 playbook-field"
        style={fieldBase}
      />
    </div>
  )
}

/* ── Number, where blank means "I do not know" ────────────────────────── */

export function NumberField({
  label,
  help,
  value,
  onChange,
  prefix,
  max,
  optional,
}: {
  label: string
  help?: string
  value: Numeric
  onChange: (v: Numeric) => void
  prefix?: string
  max?: number
  optional?: boolean
}) {
  const id = useId()
  return (
    <div>
      <Label htmlFor={id} help={help} optional={optional}>
        {label}
      </Label>
      <div className="mt-4 flex items-stretch" style={{ maxWidth: '280px' }}>
        {prefix && (
          <span
            className="font-inter flex items-center shrink-0"
            style={{
              border,
              borderRight: 'none',
              padding: '0 0.75rem',
              fontSize: '12px',
              opacity: 0.5,
              background: 'rgba(227,217,189,0.03)',
            }}
            aria-hidden="true"
          >
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          max={max}
          step="any"
          value={value === null ? '' : String(value)}
          placeholder="I do not know"
          onChange={(e) => {
            const raw = e.target.value
            if (raw === '') return onChange(null)
            const n = Number(raw)
            onChange(Number.isFinite(n) && n >= 0 ? n : null)
          }}
          className="font-fraunces playbook-field"
          style={{ ...fieldBase, width: '100%' }}
        />
      </div>
      {value === null && (
        <p className="font-inter mt-2" style={{ fontSize: '11.5px', opacity: 0.38 }}>
          Blank counts as unknown, which is different from zero.
        </p>
      )}
    </div>
  )
}

/* ── Choice ───────────────────────────────────────────────────────────── */

export function ChoiceField({
  label,
  help,
  options,
  value,
  onChange,
  compact,
}: {
  label: string
  help?: string
  options: Option[]
  value: string
  onChange: (v: string) => void
  compact?: boolean
}) {
  const name = useId()
  return (
    <fieldset className="m-0 p-0" style={{ border: 'none' }}>
      <legend className="p-0">
        <Label help={help}>{label}</Label>
      </legend>
      <div className={`mt-4 flex flex-wrap ${compact ? 'gap-2' : 'gap-2.5'}`}>
        {options.map((o) => {
          const selected = value === o.value
          return (
            <label
              key={o.value}
              className="font-inter cursor-pointer select-none playbook-chip"
              style={{
                border: selected ? '1px solid var(--amber)' : border,
                background: selected ? 'rgba(184,133,58,0.14)' : 'transparent',
                color: 'var(--birch)',
                opacity: selected ? 1 : 0.62,
                padding: compact ? '0.4rem 0.7rem' : '0.55rem 1rem',
                fontSize: compact ? '12px' : '13px',
                lineHeight: 1.3,
              }}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={selected}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              {o.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

/* ── 1 to 5 scale ─────────────────────────────────────────────────────── */

export function ScaleField({
  label,
  value,
  onChange,
}: {
  label: string
  value: Numeric
  onChange: (v: Numeric) => void
}) {
  const name = useId()
  return (
    <fieldset className="m-0 p-0" style={{ border: 'none' }}>
      <legend className="p-0">
        <Label>{label}</Label>
      </legend>
      <div className="mt-4 flex items-center gap-2 flex-wrap">
        {[1, 2, 3, 4, 5].map((n) => {
          const selected = value === n
          return (
            <label
              key={n}
              className="font-fraunces cursor-pointer select-none flex items-center justify-center playbook-chip"
              style={{
                border: selected ? '1px solid var(--amber)' : border,
                background: selected ? 'rgba(184,133,58,0.14)' : 'transparent',
                color: 'var(--birch)',
                opacity: selected ? 1 : 0.55,
                width: '46px',
                height: '46px',
                fontSize: '1.0625rem',
              }}
            >
              <input
                type="radio"
                name={name}
                value={n}
                checked={selected}
                onChange={() => onChange(n)}
                className="sr-only"
              />
              <span aria-hidden="true">{n}</span>
              <span className="sr-only">{n} out of 5</span>
            </label>
          )
        })}
        <button
          type="button"
          onClick={() => onChange(null)}
          className="font-inter ml-1"
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--birch)',
            opacity: value === null ? 0.7 : 0.35,
            fontSize: '11.5px',
            textDecoration: value === null ? 'none' : 'underline',
            textUnderlineOffset: '3px',
            cursor: 'pointer',
          }}
        >
          {value === null ? 'Not answered' : 'Clear'}
        </button>
      </div>
    </fieldset>
  )
}

/* ── Buttons ──────────────────────────────────────────────────────────── */

export function PrimaryButton({
  children,
  onClick,
  type = 'button',
  disabled,
}: {
  children: React.ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  disabled?: boolean
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="font-inter font-medium uppercase playbook-primary"
      style={{
        backgroundColor: 'var(--amber)',
        color: 'var(--surface)',
        padding: '0.8rem 2rem',
        fontSize: '12.5px',
        letterSpacing: '0.08em',
        border: 'none',
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.45 : 1,
      }}
    >
      {children}
    </button>
  )
}

export function QuietButton({
  children,
  onClick,
  type = 'button',
}: {
  children: React.ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="font-inter font-medium uppercase playbook-quiet"
      style={{
        background: 'transparent',
        color: 'var(--birch)',
        padding: '0.8rem 1.5rem',
        fontSize: '12.5px',
        letterSpacing: '0.08em',
        border,
        cursor: 'pointer',
        opacity: 0.7,
      }}
    >
      {children}
    </button>
  )
}

export function Checkbox({
  label,
  help,
  checked,
  onChange,
}: {
  label: string
  help?: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  const id = useId()
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{
          marginTop: '0.3rem',
          width: '17px',
          height: '17px',
          accentColor: 'var(--amber)',
          flexShrink: 0,
          cursor: 'pointer',
        }}
      />
      <div>
        <label
          htmlFor={id}
          className="font-fraunces text-birch"
          style={{ fontSize: '1rem', lineHeight: 1.55, cursor: 'pointer' }}
        >
          {label}
        </label>
        {help && (
          <p className="font-inter mt-1" style={{ fontSize: '12px', lineHeight: 1.55, opacity: 0.45 }}>
            {help}
          </p>
        )}
      </div>
    </div>
  )
}

/* ── Prose helpers ────────────────────────────────────────────────────── */

export function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="space-y-5">
      {paragraphs.map((p, i) => (
        <p
          key={i}
          className="font-fraunces font-normal text-birch"
          style={{ fontSize: '1.0625rem', lineHeight: 1.85, opacity: 0.85 }}
        >
          {p}
        </p>
      ))}
    </div>
  )
}

export function Aside({
  label,
  children,
}: {
  label?: string
  children: React.ReactNode
}) {
  return (
    <div style={{ borderLeft: '2px solid var(--amber)', paddingLeft: '1.5rem' }}>
      {label && <div className="mb-4">
        <SectionLabel>{label}</SectionLabel>
      </div>}
      {children}
    </div>
  )
}
