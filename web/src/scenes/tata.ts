import { FOV } from './config'

const TAN = Math.tan((FOV / 2) * (Math.PI / 180))

/** Tinggi pandang dunia pada jarak z dari kamera. */
export const tinggiPandang = (z: number) => 2 * z * TAN
