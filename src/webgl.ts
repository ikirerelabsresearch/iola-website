/** Whether the processor does the drawing, for want of a graphics chip. Every picture is then slow, so a page should ask for few. */
export function drawnInSoftware(gl: WebGL2RenderingContext) {
  // Chrome and Safari give the real name of the renderer through an extension only.
  let renderer = String(gl.getParameter(gl.RENDERER))
  if (renderer === 'WebKit WebGL') renderer = String(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER))
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)
}
