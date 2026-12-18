import { createContext, useContext } from 'react'

/** Which full-screen slide is showing, and how to move to another. */
export const DeckContext = createContext({ index: 0, count: 0, ids: [], goTo: () => {}, next: () => {}, prev: () => {} })
export const useDeck = () => useContext(DeckContext)

/** Per slide: `active` is true while it is the one on screen (after the preloader). */
export const SlideContext = createContext({ active: true })
export const useSlide = () => useContext(SlideContext)
