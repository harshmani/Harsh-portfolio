import { ReactElement, SVGProps } from 'react'

interface CodeBracketsIconProps extends SVGProps<SVGSVGElement> {
  size?: number
}

export default function CodeBracketsIcon({ size = 16, ...props }: CodeBracketsIconProps): ReactElement {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="m8 5-7 7 7 7" />
      <path d="m16 5 7 7-7 7" />
    </svg>
  )
}
