// The language model Flare can use: SmolLM2-360M-Instruct, open, Apache 2.0, unchanged.
// https://huggingface.co/HuggingFaceTB/SmolLM2-360M-Instruct
//
// Pinned to one exact version. Every 16 MB piece has its SHA-256 here, and a piece that doesn't match is thrown away.
// Made by scripts/flare-model.mjs. How it was chosen and measured: README.md, "Flare".

const REPO = "HuggingFaceTB/SmolLM2-360M-Instruct";
const REVISION = "a10cc1512eabd3dde888204e902eca88bddb4951";
const HOST = "https://huggingface.co";

const SMALL_FILES = [
  {
    path: "config.json",
    size: 846,
    pieces: ["Ik9yNU8Q1hejWcyCrRWjyW6Ga5sv+tuBmX7uqeiOIu4="],
  },
  {
    path: "generation_config.json",
    size: 132,
    pieces: ["h7kW7aqrZrOJm50N0HUnJ9/2ZmaG2gUE2JrgpuBVoBM="],
  },
  {
    path: "tokenizer.json",
    size: 2104556,
    pieces: ["nKms3bZSWhlOyKx6h/JPu6cjKpoV/6GvDBIk/NiI5Hw="],
  },
  {
    path: "tokenizer_config.json",
    size: 3764,
    pieces: ["Tsd9RPYu/rONfgRKHbMY9qk5Q4QlMS36MzuDgtutmN8="],
  },
];

/** For a graphics chip (WebGPU) with half-precision numbers. */
const GRAPHICS = {
  path: "onnx/model_q4f16.onnx",
  size: 272737275,
  pieces: [
    "eDCFVrrXCMKca5mUFAEt4oTyP/ScoAdvke+D6Ktmu+s=",
    "kVXEWAt2NXmWfXrMgeQeGjnjCOq9yThHlMtJEbSqaDk=",
    "0dik7TOL8sNze9f00Vqb7Dk9ESXhhW61bYasms4wSL0=",
    "ROeaPVlhel3hP/o7FjrSn/1AuQesKhTwIEZvOrKW2TQ=",
    "msJil8nTleqvISy6pqJ5Na8fCE8vP0xABOzf3QlWAb0=",
    "S3n99dUDUtA7EhlvYtfgx9A5Nt3rFy5Cp0C6tBCb3wU=",
    "0CipT7h/RDANOhW/pYfm4zOtcAUEHdo+eigdZjbu6s0=",
    "b4nSBdyMGVWiUW/Iu/VrTMeHDPnzqAUsma9BRKKoBA8=",
    "9RCyVnCfueyOuoWCTplzpINbk8DOMAlmRUSbjNYHz6U=",
    "7yiA64e2EP/tKrwSF8TMslh4lkLTpDSnQgPpTLRC5oU=",
    "sgeRgufNFOJ51Fu+X4kBjMRh1XOM6SkuWui9vjh0I7U=",
    "7H4Cla/9yHWAKC8apP2JcLrnlNS04hliW+FsikCNUH0=",
    "pE7IHIy8VTxbhljG60H+IopR03zbs0msnQreF46730s=",
    "ZvZfzSYXTIMy9bKkqyCAQyLC8bcYHmIuzKGkvC6fskc=",
    "nTDBCS8W6Ci80ZESdCvdXegZgu8xc2N1h/MA245TCmI=",
    "i/mnVOYHzVyXVdeh5Vkv9Khx5CpPJsYZvxW1GKSktGw=",
    "4TLrkV9Mvmthe9zQ/OHNR3x3ZGeIFDxWrZfBU9HFhps=",
  ],
};

/** For the processor. Works everywhere, slowly. */
const PROCESSOR = {
  path: "onnx/model_quantized.onnx",
  size: 364564671,
  pieces: [
    "D3j/Lf8Aka7boVv4CKsjwpDhWg5cHb/iTUXQ9HEhG74=",
    "31o7Re5BJih+NKe+dxhF7bJjElYfB8eApvm6zZfbt30=",
    "ylwgpaLKWoBKXlxmYkxaSUfZHMHWW3Wh0w1WQRmri0A=",
    "dtak6rAxLNA1rCYUSkytecagkOaUVO7hoKXggHCtLEA=",
    "gb+z//GTX+mWEKqZmjdkutwhpZMmqs7P+C4YoMWLlqg=",
    "tGujc31BQHK8YT0iGDi0+NT2BTvSbrTMEWRKykA+q80=",
    "8gA4LMQ7V5pDR+ilV9xn/Pc5wEDG5uKsWQQ8zq7cZ5I=",
    "uLIkyIMYjTdNL5lvuM9zYlunx4Vb0ULtkmc+G7Tybkg=",
    "nxdRvogYZsQiETvFlaiB52Zal3SMTE8pqIasbp6y2EI=",
    "VO/lY4r5++ZTgKFgS9t/WRnhkdIfg0RYlJABIOd33X0=",
    "fNJfFeb+0OvXRmr/e/CU07rRaOvnjKNqfUuH9TZrI9Q=",
    "uRNjJVTfjDsg5WOhO19OQvfeAKtQIUVa/kf1FrNG/kU=",
    "J9ds598K9l7saGS+xJ7bMH517+meq4JbXENmNZdjec4=",
    "BcnIk7HLVWM22K34vCZqoelwKf2bYTHNvy8DdaKiFWM=",
    "f5V1PhIaH8NMy7BHyYrBG2G6EVXGfIwtoOsrO8QjieQ=",
    "2NRFEvlCLtx/URO745B+Ul+vHT9uuAIclj/1f0hqhw0=",
    "xAO5hySsEwWStxZCNUlQ04ixEX5+gX+hR9SxzZdtaJk=",
    "YVQClftrtLkMMIQMitj9vVR9sSBC/MSKSh2KjP9pHF4=",
    "eVn9zmKz7yGTAefVO4bk4SCV1SjDxa4vTjJHZ6JNhYY=",
    "lG0Y8OpicCEGEGpREyzg6iNIraAl1sY6MHkaCmotln8=",
    "6gq7gJ5Qcsh9qw/XcFkZq/00roKFhAfA0CYjSSTNJH8=",
    "H61aLiWokp43K8pYwCs2o8Vs383EutBeLh2e/UrnMI0=",
  ],
};

const model = (dtype, weights) => ({ host: HOST, repo: REPO, revision: REVISION, dtype, files: [...SMALL_FILES, weights] });

export const MODELS = { webgpu: model("q4f16", GRAPHICS), wasm: model("q8", PROCESSOR) };

/** The program that runs it, from our own site: transformers.js and its WebAssembly engine. */
export const ENGINE_BYTES = 27_502_751;

export const downloadBytes = (device) => MODELS[device].files.reduce((sum, file) => sum + file.size, ENGINE_BYTES);
export const megabytes = (bytes) => `${Math.round(bytes / 1_000_000)} MB`;
