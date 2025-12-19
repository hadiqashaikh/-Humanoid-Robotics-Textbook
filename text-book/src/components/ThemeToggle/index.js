import React, { useEffect, useState } from 'react';
import { useColorMode, useThemeContext } from '@docusaurus/theme-common';
import clsx from 'clsx';

import styles from './styles.module.css';

const ThemeToggle = ({ className }) => {
  const [theme, setTheme] = useState('light');
  const { colorMode, setColorMode } = useColorMode();

  // Get system preference
  const getSystemTheme = () => {
    if (typeof window !== 'undefined') {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      return systemPrefersDark ? 'dark' : 'light';
    }
    return 'light';
  };

  // Initialize theme based on saved preference or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme-preference');
    const initialTheme = savedTheme || getSystemTheme();
    setTheme(initialTheme);
    setColorMode(initialTheme);
  }, []);

  // Handle theme change
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    setColorMode(newTheme);
    localStorage.setItem('theme-preference', newTheme);
  };

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      if (!localStorage.getItem('theme-preference')) {
        const newTheme = e.matches ? 'dark' : 'light';
        setTheme(newTheme);
        setColorMode(newTheme);
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return (
    <button
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      className={clsx(
        'clean-btn',
        className,
        styles.themeToggle,
        styles[theme]
      )}
      onClick={toggleTheme}
      type="button">
      <div className={styles.themeToggleIcon}>
        {theme === 'light' ? (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
              fill="currentColor"
              d="M12 18C8.68629 18 6 15.3137 6 12C6 8.68629 8.68629 6 12 6C15.3137 6 18 8.68629 18 12C18 15.3137 15.3137 18 12 18ZM12 16C14.2091 16 16 14.2091 16 12C16 9.79086 14.2091 8 12 8C9.79086 8 8 9.79086 8 12C8 14.2091 9.79086 16 12 16Z"
            />
            <path
              fill="currentColor"
              d="M12 4V2M12 22V20M4 12H2M6.31371 6.31371L4.8995 4.8995M17.6863 6.31371L19.1005 4.8995M6.31371 17.6863L4.8995 19.1005M17.6863 17.6863L19.1005 19.1005"
              stroke="currentColor"
            />
          </svg>
        ) : (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
              fill="currentColor"
              d="M12.0055 5.5C12.0055 4.94772 11.5577 4.5 11.0055 4.5C10.4532 4.5 10.0055 4.94772 10.0055 5.5C10.0055 6.05228 10.4532 6.5 11.0055 6.5C11.5577 6.5 12.0055 6.05228 12.0055 5.5Z"
            />
            <path
              fill="currentColor"
              d="M12.0055 18.5C12.0055 17.9477 11.5577 17.5 11.0055 17.5C10.4532 17.5 10.0055 17.9477 10.0055 18.5C10.0055 19.0523 10.4532 19.5 11.0055 19.5C11.5577 19.5 12.0055 19.0523 12.0055 18.5Z"
            />
            <path
              fill="currentColor"
              d="M5.3995 7.3995C5.14426 7.14426 4.7302 7.14426 4.47496 7.3995C4.21972 7.65474 4.21972 8.0688 4.47496 8.32404L6.10054 9.94962C6.35578 10.2049 6.76984 10.2049 7.02508 9.94962C7.28032 9.69438 7.28032 9.28032 7.02508 9.02508L5.3995 7.3995Z"
            />
            <path
              fill="currentColor"
              d="M18.6005 16.6005C18.8558 16.8558 19.2698 16.8558 19.525 16.6005C19.7803 16.3453 19.7803 15.9312 19.525 15.676L17.8995 14.0504C17.6442 13.7951 17.2302 13.7951 16.9749 14.0504C16.7197 14.3056 16.7197 14.7197 16.9749 14.9749L18.6005 16.6005Z"
            />
            <path
              fill="currentColor"
              d="M4.47496 15.676C4.21972 15.9312 4.21972 16.3453 4.47496 16.6005C4.7302 16.8558 5.14426 16.8558 5.3995 16.6005L7.02508 14.9749C7.28032 14.7197 7.28032 14.3056 7.02508 14.0504C6.76984 13.7951 6.35578 13.7951 6.10054 14.0504L4.47496 15.676Z"
            />
            <path
              fill="currentColor"
              d="M19.525 8.32404C19.7803 8.0688 19.7803 7.65474 19.525 7.3995C19.2698 7.14426 18.8558 7.14426 18.6005 7.3995L16.9749 9.02508C16.7197 9.28032 16.7197 9.69438 16.9749 9.94962C17.2302 10.2049 17.6442 10.2049 17.8995 9.94962L19.525 8.32404Z"
            />
            <path
              fill="currentColor"
              d="M5.5 12.0055C5.5 12.5577 5.05228 13.0055 4.5 13.0055C3.94772 13.0055 3.5 12.5577 3.5 12.0055C3.5 11.4532 3.94772 11.0055 4.5 11.0055C5.05228 11.0055 5.5 11.4532 5.5 12.0055Z"
            />
            <path
              fill="currentColor"
              d="M20.5 12.0055C20.5 12.5577 20.0523 13.0055 19.5 13.0055C18.9477 13.0055 18.5 12.5577 18.5 12.0055C18.5 11.4532 18.9477 11.0055 19.5 11.0055C20.0523 11.0055 20.5 11.4532 20.5 12.0055Z"
            />
            <path
              fill="currentColor"
              d="M16.1005 17.8995C16.3558 17.6442 16.3558 17.2302 16.1005 16.9749C15.8453 16.7197 15.4312 16.7197 15.176 16.9749L13.5504 18.6005C13.2951 18.8558 13.2951 19.2698 13.5504 19.525C13.8056 19.7803 14.2197 19.7803 14.4749 19.525L16.1005 17.8995Z"
            />
            <path
              fill="currentColor"
              d="M9.94962 17.8995L8.32404 16.2739C8.0688 16.0187 7.65474 16.0187 7.3995 16.2739C7.14426 16.5292 7.14426 16.9432 7.3995 17.1985L9.02508 18.824C9.28032 19.0793 9.69438 19.0793 9.94962 18.824C10.2049 18.5687 10.2049 18.1547 9.94962 17.8995Z"
            />
            <path
              fill="currentColor"
              d="M16.1005 6.10054L14.4749 4.47496C14.2197 4.21972 13.8056 4.21972 13.5504 4.47496C13.2951 4.7302 13.2951 5.14426 13.5504 5.3995L15.176 7.02508C15.4312 7.28032 15.8453 7.28032 16.1005 7.02508C16.3558 6.76984 16.3558 6.35578 16.1005 6.10054Z"
            />
            <path
              fill="currentColor"
              d="M9.94962 6.10054C9.69438 5.8453 9.28032 5.8453 9.02508 6.10054C8.76984 6.35578 8.76984 6.76984 9.02508 7.02508L10.6507 8.65066C10.9059 8.9059 11.32 8.9059 11.5752 8.65066C11.8305 8.39542 11.8305 7.98136 11.5752 7.72612L9.94962 6.10054Z"
            />
          </svg>
        )}
      </div>
    </button>
  );
};

export default ThemeToggle;