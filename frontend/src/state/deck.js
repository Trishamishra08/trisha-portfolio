import { createContext, useContext, useEffect } from 'react'

/** Which full-screen slide is showing, and how to move to another. */
export const DeckContext = createContext({ index: 0, count: 0, ids: [], goTo: () => {}, next: () => {}, prev: () => {} })
export const useDeck = () => useContext(DeckContext)

/** Per slide: `active` is true while it is the one on screen (after the preloader). */
export const SlideContext = createContext({ active: true, register: () => () => {} })
export const useSlide = () => useContext(SlideContext)

/**
 * Lets a slide turn scroll input into its own animation before the deck moves on.
 * `fn(deltaPx)` returns true when it used the scroll (e.g. the intro filling its letters),
 * false when it is finished in that direction and the deck may take over.
 */
export function useSlideScrub(fn) {
  const { register } = useSlide()
  useEffect(() => register(fn), [register, fn])
}
