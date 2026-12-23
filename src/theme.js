import {
  experimental_extendTheme as extendTheme
} from '@mui/material/styles'

const APP_BAR_HEIGHT = '60px'
const BOARD_BAR_HEIGHT = '64px'
const BOARD_CONTENT_HEIGHT = `calc(100vh - ${APP_BAR_HEIGHT} - ${BOARD_BAR_HEIGHT})`

// Obsidian Soft Rounded design system (Minimalism + Flat Design + Monoline Icons)
const theme = extendTheme({
  trello: {
    appBarHeight: APP_BAR_HEIGHT,
    boardBarHeight: BOARD_BAR_HEIGHT,
    boardContentHeight: BOARD_CONTENT_HEIGHT
  },
  shape: {
    borderRadius: 14
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 500,
      letterSpacing: '-0.01em'
    },
    h4: { fontWeight: 600, letterSpacing: '-0.025em' },
    h5: { fontWeight: 600, letterSpacing: '-0.02em' },
    h6: { fontWeight: 600, letterSpacing: '-0.015em' }
  },
  colorSchemes: {
    light: {
      palette: {
        background: {
          default: '#F5F5F4',
          paper: '#FFFFFF'
        },
        text: {
          primary: '#141413',
          secondary: '#666662',
          disabled: '#8C8C87'
        },
        primary: {
          main: '#141413',
          light: '#2D2D2A',
          dark: '#000000',
          contrastText: '#FFFFFF'
        },
        secondary: {
          main: '#52524E',
          contrastText: '#FFFFFF'
        },
        success: { main: '#2E7D5B', contrastText: '#FFFFFF' },
        warning: { main: '#B8791F', contrastText: '#FFFFFF' },
        error: { main: '#C24136', contrastText: '#FFFFFF' },
        divider: 'rgba(20, 20, 19, 0.08)',
        action: {
          hover: 'rgba(20, 20, 19, 0.05)',
          selected: 'rgba(20, 20, 19, 0.08)',
          disabled: 'rgba(20, 20, 19, 0.28)',
          disabledBackground: 'rgba(20, 20, 19, 0.06)'
        },
        obsidian: {
          bar: '#FFFFFF',
          column: '#EBEBE8',
          card: '#FFFFFF',
          soft: '#F4F4F2',
          chip: '#F2F2EF',
          chipHover: '#E7E7E3',
          border: 'rgba(20, 20, 19, 0.08)',
          borderStrong: 'rgba(20, 20, 19, 0.14)',
          shadowCard: '0 1px 2px rgba(0, 0, 0, 0.04)',
          shadowCardHover: '0 4px 12px rgba(0, 0, 0, 0.07)',
          shadowModal: '0 24px 64px rgba(0, 0, 0, 0.12)',
          scrollTrack: '#E6E6E2',
          scrollThumb: 'rgba(20, 20, 19, 0.22)',
          scrollThumbHover: 'rgba(20, 20, 19, 0.36)'
        }
      }
    },
    dark: {
      palette: {
        background: {
          default: '#0C0C0D',
          paper: '#1C1C1F'
        },
        text: {
          primary: '#F2F2F0',
          secondary: '#9A9A95',
          disabled: '#6E6E6A'
        },
        primary: {
          main: '#F2F2F0',
          light: '#FFFFFF',
          dark: '#D6D6D2',
          contrastText: '#0C0C0D'
        },
        secondary: {
          main: '#A1A19A',
          contrastText: '#0C0C0D'
        },
        success: { main: '#6EB594', contrastText: '#0C0C0D' },
        warning: { main: '#D9A657', contrastText: '#0C0C0D' },
        error: { main: '#E07A70', contrastText: '#0C0C0D' },
        divider: 'rgba(255, 255, 255, 0.08)',
        action: {
          hover: 'rgba(255, 255, 255, 0.06)',
          selected: 'rgba(255, 255, 255, 0.10)',
          disabled: 'rgba(255, 255, 255, 0.28)',
          disabledBackground: 'rgba(255, 255, 255, 0.06)'
        },
        obsidian: {
          bar: '#131315',
          column: '#141416',
          card: '#1C1C1F',
          soft: '#141416',
          chip: 'rgba(255, 255, 255, 0.05)',
          chipHover: 'rgba(255, 255, 255, 0.10)',
          border: 'rgba(255, 255, 255, 0.08)',
          borderStrong: 'rgba(255, 255, 255, 0.14)',
          shadowCard: '0 1px 2px rgba(0, 0, 0, 0.25)',
          shadowCardHover: '0 6px 18px rgba(0, 0, 0, 0.42)',
          shadowModal: '0 28px 72px rgba(0, 0, 0, 0.65)',
          scrollTrack: '#141416',
          scrollThumb: 'rgba(242, 242, 240, 0.18)',
          scrollThumbHover: 'rgba(242, 242, 240, 0.32)'
        }
      }
    }
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: '999px',
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '0.875rem',
          boxShadow: 'none',
          color: theme.palette.text.primary,
          '&:hover': {
            boxShadow: 'none'
          }
        }),
        containedPrimary: ({ theme }) => ({
          backgroundColor: theme.palette.primary.main,
          color: theme.palette.primary.contrastText,
          '&:hover': {
            backgroundColor: theme.palette.primary.main,
            opacity: 0.88
          }
        }),
        outlined: ({ theme }) => ({
          borderColor: theme.palette.obsidian.borderStrong,
          color: theme.palette.text.primary,
          '&:hover': {
            borderColor: theme.palette.obsidian.borderStrong,
            backgroundColor: theme.palette.action.hover
          }
        })
      }
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: '999px',
          color: theme.palette.text.secondary,
          '&:hover': {
            backgroundColor: theme.palette.action.hover,
            color: theme.palette.text.primary
          }
        })
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundImage: 'none',
          borderColor: theme.palette.obsidian.border
        })
      }
    },
    MuiPopover: {
      styleOverrides: {
        paper: ({ theme }) => ({
          borderRadius: '18px',
          border: `1px solid ${theme.palette.obsidian.border}`,
          backgroundColor: theme.palette.obsidian.card,
          boxShadow: theme.palette.obsidian.shadowModal,
          backgroundImage: 'none'
        })
      }
    },
    MuiMenu: {
      styleOverrides: {
        paper: ({ theme }) => ({
          borderRadius: '16px',
          border: `1px solid ${theme.palette.obsidian.border}`,
          backgroundColor: theme.palette.obsidian.card,
          boxShadow: theme.palette.obsidian.shadowModal,
          backgroundImage: 'none'
        })
      }
    },
    MuiDialog: {
      styleOverrides: {
        paper: ({ theme }) => ({
          borderRadius: '24px',
          border: `1px solid ${theme.palette.obsidian.border}`,
          backgroundColor: theme.palette.obsidian.card,
          boxShadow: theme.palette.obsidian.shadowModal,
          backgroundImage: 'none'
        })
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: '12px',
          color: theme.palette.text.primary,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.obsidian.border
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.obsidian.borderStrong
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.text.primary,
            borderWidth: '1px'
          }
        })
      }
    },
    MuiInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.text.primary,
          fontSize: '0.9375rem'
        })
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: '999px',
          fontWeight: 500
        }
      }
    },
    MuiBadge: {
      styleOverrides: {
        badge: ({ theme }) => ({
          backgroundColor: theme.palette.error.main,
          color: '#FFFFFF',
          fontSize: '0.6875rem',
          fontWeight: 600
        })
      }
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          '&.MuiTypography-body2': {
            fontSize: '0.875rem'
          }
        }
      }
    },
    MuiSvgIcon: {
      styleOverrides: {
        root: {
          fontSize: '1.25rem'
        }
      }
    },
    MuiMenuItem: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: '10px',
          margin: '2px 6px',
          padding: '7px 10px',
          fontSize: '0.875rem',
          color: theme.palette.text.secondary,
          '& .MuiListItemIcon-root': {
            color: theme.palette.text.secondary,
            minWidth: 32
          },
          '&:hover': {
            backgroundColor: theme.palette.action.hover,
            color: theme.palette.text.primary
          },
          '&:hover .MuiListItemIcon-root': {
            color: theme.palette.text.primary
          }
        })
      }
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          '&:last-child': {
            paddingBottom: '12px'
          }
        }
      }
    },
    MuiCssBaseline: {
      styleOverrides: (theme) => ({
        body: {
          backgroundColor: theme.palette.background.default,
          color: theme.palette.text.primary,
          '@supports not selector(::-webkit-scrollbar)': {
            '*': {
              scrollbarWidth: 'thin',
              scrollbarColor: `${theme.palette.obsidian.scrollThumb} ${theme.palette.obsidian.scrollTrack}`
            }
          },
          '*::-webkit-scrollbar': {
            width: '7px',
            height: '7px'
          },
          '*::-webkit-scrollbar-track': {
            backgroundColor: theme.palette.obsidian.scrollTrack,
            borderRadius: '999px'
          },
          '*::-webkit-scrollbar-thumb': {
            backgroundColor: theme.palette.obsidian.scrollThumb,
            borderRadius: '999px'
          },
          '*::-webkit-scrollbar-thumb:hover': {
            backgroundColor: theme.palette.obsidian.scrollThumbHover
          },
          '*::-webkit-scrollbar-corner': {
            backgroundColor: 'transparent'
          }
        }
      })
    }
  }
})

export default theme
