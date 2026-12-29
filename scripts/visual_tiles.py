"""Decode one full-resolution FLUX latent in overlapping windows on small GPUs."""


class TiledDecoder:
    def __init__(self, vae):
        self.vae = vae

    def decode(self, latents):
        import mlx.core as mx
        import numpy as np

        # FLUX maps each latent pixel to eight output pixels. Use a smooth
        # crossfade so decoder padding has minimal influence at interior edges.
        mx.eval(latents)
        side = latents.shape[-1]
        tile = 56
        step = (side - tile) // 2
        width = side * 8
        size = tile * 8
        overlap = (tile - step) * 8
        ramp = np.sin(np.linspace(0, np.pi / 2, overlap, dtype=np.float32)) ** 2
        windows = []
        for pos in (0, step, 2 * step):
            weight = np.ones(size, np.float32)
            if pos:
                weight[:overlap] = ramp
            if pos + tile < side:
                weight[-overlap:] = ramp[::-1]
            windows.append((pos, weight))

        image = np.zeros((1, 3, width, width), np.float32)
        for y, wy in windows:
            for x, wx in windows:
                patch = self.vae.decode(latents[:, :, y:y+tile, x:x+tile])
                pixels = np.asarray(patch.astype(mx.float32))
                image[:, :, y*8:y*8+size, x*8:x*8+size] += pixels * np.outer(wy, wx)
                del patch, pixels
        return mx.array(image)
