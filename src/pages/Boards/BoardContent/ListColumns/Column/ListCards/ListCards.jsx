
import Box from '@mui/material/Box'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import Cards from './Cards/Cards'
const COLUMN_HEADER_HEIGHT = '50px'
const COLUMN_FOOTER_HEIGHT = '60px'
function ListCards({ cards }) {

  return (
    <SortableContext items={cards?.map(c => c._id)} strategy={verticalListSortingStrategy}>
      <Box sx={{
        pl: 1,
        pr: 0.75,
        py: 1,
        m: 0,
        display: 'flex',
        alignItems: 'stretch',
        flexDirection: 'column',
        gap: 1,
        minHeight: 0,
        overflowX: 'hidden',
        overflowY: 'auto',
        flex: 1,
        maxHeight: (theme) => `calc(${theme.trello.boardContentHeight} - ${theme.spacing(5)} - ${COLUMN_HEADER_HEIGHT} - ${COLUMN_FOOTER_HEIGHT})`,
        '@supports not selector(::-webkit-scrollbar)': {
          scrollbarWidth: 'thin',
          scrollbarColor: (theme) => `${theme.palette.obsidian.scrollThumb} ${theme.palette.obsidian.scrollTrack}`
        },
        '&::-webkit-scrollbar': {
          width: '6px'
        },
        '&::-webkit-scrollbar-track': {
          backgroundColor: (theme) => theme.palette.obsidian.scrollTrack,
          borderRadius: '999px',
          margin: '4px 0'
        },
        '&::-webkit-scrollbar-thumb': {
          backgroundColor: (theme) => theme.palette.obsidian.scrollThumb,
          borderRadius: '999px'
        },
        '&::-webkit-scrollbar-thumb:hover': {
          backgroundColor: (theme) => theme.palette.obsidian.scrollThumbHover
        }
      }}>
        {cards?.map(card => <Cards key={card._id} card={card} />)}

      </Box>
    </SortableContext>
  )

}

export default ListCards
