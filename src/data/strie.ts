/** Strie de boule : moitié visible d'un cercle tracé sur une sphère de rayon r, à la distance d (de -1 à 1) de son centre. */
export const strie = (r: number, d: number, inclinaison = 0.42) => {
  const w = Math.sqrt(1 - d * d) * r
  const y = d * Math.cos(inclinaison) * r
  return `M${-w} ${y}A${w} ${w * Math.sin(inclinaison)} 0 0 0 ${w} ${y}`
}
