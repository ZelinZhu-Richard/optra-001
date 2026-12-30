# Light on a folded hawk

The game and its build use a finished table in [73_guardians.js](../../src/73_guardians.js). Everything in this folder is optional. Neither tool connects to a service.

[study.mjs](study.mjs) starts with the same Three.js bird as the game. It keeps the winding of every triangle, welds shared points within each hinge and labels warm faces with one bit. The input contains the positions of 918 points, 956 index triples, the warm labels and three sets of nine transforms.

[field.py](field.py) runs on an NVIDIA L4 or compatible CUDA setup with Python 3, NVRTC and the driver. It casts 32,768 cosine-weighted rays from just inside each corner on **each** face, for each pose. The nearest surface in 2.46 model units contributes `1 / (1 + 1.641 × distance²)` to shelter. A gold or red face also contributes to the warm channel. Blue vanes that open only after the release have clear sky on both sides.

## Reproduce the study

Use an empty scratch folder inside the checkout. From the repository root, on a machine set up for CUDA, run

```sh
mkdir -p test/out/light
cd test/out/light
node ../../../art/vesper/study.mjs input
cp ../../../art/vesper/field.py .
python3 field.py
node ../../../art/vesper/study.mjs pack > table.txt
```

The Python script reads `folds.bin` beside itself and writes `transfer.dat` in the working directory. The final command prints the nine encoded rows. It does not edit any source. A different driver or floating point implementation may round individual values differently.

With the original transfer file, `node art/vesper/study.mjs verify path/to/transfer.dat` checks every packed byte from the repository root. Its SHA-256 is `2a8b730c6229c160724180acdc14994c518cfc7ad0f4e304f6d1ae225c0f2d03`. For CPU-only checks run `node --test test/iris.mjs`. Those compare each side to the mean of a separate run with 512 directions per corner.

This study uses the nine original panels in a fixed order. If those panels change, review the dimensions, the camera-facing side of every new crease and the CPU reference before replacing the table.
