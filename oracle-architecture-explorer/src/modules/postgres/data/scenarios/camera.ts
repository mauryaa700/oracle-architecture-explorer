import type { CameraTarget } from '../../../../types'

/** Camera presets for the PostgreSQL walkthroughs. */
export const CAM = {
  overview: { position: [9, 9.5, 30], lookAt: [2.6, 1.4, 0] },
  clientWide: { position: [-2, 13.5, 18], lookAt: [-1.5, 9, 1] },
  postmaster: { position: [-5, 12, 10.5], lookAt: [-3, 9, 1] },
  fork: { position: [1.5, 12.5, 12.5], lookAt: [1.5, 9.4, 0.6] },
  hba: { position: [5, 13, 10], lookAt: [3.4, 10, 0.2] },
  session: { position: [-1.5, 12.5, 16], lookAt: [-1.5, 9, 1] },
  sharedMem: { position: [4, 9.5, 15], lookAt: [1, 6.5, -0.5] },
  backendMem: { position: [12, 12, 11], lookAt: [7.6, 9, 0.8] },
  backendClose: { position: [8.5, 11.5, 8.5], lookAt: [5.5, 9, 1] },
  lockTable: { position: [-1, 9, 10], lookAt: [-3, 6, -0.5] },
  buffers: { position: [9.5, 7.2, 9.5], lookAt: [3.6, 4.4, -1.4] },
  bufferClose: { position: [7.8, 6.6, 5.8], lookAt: [3.6, 3.9, -1.4] },
  victim: { position: [-2, 6, 14], lookAt: [0, 2.6, 0.5] },
  ioPath: { position: [15, 3, 13], lookAt: [6, 0, 0.5] },
  osCache: { position: [11, 1.5, 11], lookAt: [3.6, -2.2, -1.4] },
  diskRead: { position: [12, -1.5, 13], lookAt: [3, -4.8, -1.4] },
  page: { position: [8.5, 5.5, 7.5], lookAt: [3.6, 3.6, -1.4] },
  result: { position: [0, 13.5, 22], lookAt: [-1.5, 7.5, 0] },
} satisfies Record<string, CameraTarget>
