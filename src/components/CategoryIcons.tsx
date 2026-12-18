import type { ProductCategory } from '../types/consultation';

interface CategoryIconProps {
  category: ProductCategory;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-6 h-6' }: CategoryIconProps) {
  switch (category) {
    case 'Bra':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M8.5 6.5V12.5M23.5 6.5V12.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M4.5 19.5C4.5 15.2 7.1 12.2 10.5 12.2C13.2 12.2 15.1 14.3 16 17.2C16.9 14.3 18.8 12.2 21.5 12.2C24.9 12.2 27.5 15.2 27.5 19.5C27.5 21.6 25.9 23 23.8 23H8.2C6.1 23 4.5 21.6 4.5 19.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M5.5 20.5C8.5 21.4 13.3 21.4 16 18.2C18.7 21.4 23.5 21.4 26.5 20.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'Panty':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 10.5H27V14.2C22.4 15.2 19.5 18.9 18.2 24H13.8C12.5 18.9 9.6 15.2 5 14.2V10.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M5.5 13H26.5"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'Shapewear':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M11 5.5V9.5M21 5.5V9.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M9.5 9.5H22.5L21.2 15.8C22.9 18.2 23.8 21.1 23.5 24.5L18.4 26.2L16 22.8L13.6 26.2L8.5 24.5C8.2 21.1 9.1 18.2 10.8 15.8L9.5 9.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M11 16H21"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'Swimwear':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M10.5 5.5L12 10.5M21.5 5.5L20 10.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M9.5 10.5C11.5 12.2 14.2 12.8 16 12.8C17.8 12.8 20.5 12.2 22.5 10.5L21.2 17.5C22.7 19.6 23.4 22.2 23 25L16 26.5L9 25C8.6 22.2 9.3 19.6 10.8 17.5L9.5 10.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M10 19.5C12.5 20.5 19.5 20.5 22 19.5"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'Activewear':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M10 6.5H22L23.5 13L22.5 26.5H18L16 16.5L14 26.5H9.5L8.5 13L10 6.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 10.5H22.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'Cycling':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="9.5" cy="21" r="4.5" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="22.5" cy="21" r="4.5" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="M9.5 21L14.5 13.5H19.5L22.5 21M14.5 13.5L16.5 21H9.5M18.5 10.5H21.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
