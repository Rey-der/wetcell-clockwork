// The frame mark: how a page tells the engine that nothing has been shown yet.
//
// An engine that is loaded as a module cannot find out in time whether the reader has already seen the page: the
// browser's own record of paints arrives a few frames after the paint. A page that wants the engine to choose
// freely before the first frame, and quietly after it (mount option quiet), puts FRAME_MARK into its head as a
// classic inline script:
//
//   <script>document.documentElement.setAttribute('data-cw-frame','0');requestAnimationFrame(function(){document.documentElement.setAttribute('data-cw-frame','1')})</script>
//
// The browser runs animation-frame callbacks only when it renders: not while a stylesheet or a render-blocking
// script holds the first frame back, and not in a tab that is hidden. "0" therefore means that no frame has been
// produced since the script ran. "1" means that one was produced; whether it showed the section is not known, and
// the engine takes the page as seen. Without the mark the engine takes every visible page as seen.
//
// A page with a content security policy that forbids inline scripts sets the attribute from a script of its own;
// what counts is the attribute, not this text.
export const FRAME_ATTRIBUTE = 'data-cw-frame';
export const FRAME_MARK = `document.documentElement.setAttribute('${FRAME_ATTRIBUTE}','0');requestAnimationFrame(function(){document.documentElement.setAttribute('${FRAME_ATTRIBUTE}','1')})`;
