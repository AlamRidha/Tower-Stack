module.exports = {
  block: {
    initWidth: 10,
    initHeight: 2,
    initDepth: 10,
    initColor: 0xad6c86,
    initSpeed: 0.1,
    acceleration: 0.005,
    maxSpeed: 2,
  },

  camera: {
    depth: 20,
    near: -100,
    far: 1000,
    position: [2, 2, 2],
    lookAt: [0, 0, 0],
  },

  lights: [
    {
      type: "DirectionalLight",
      intensity: 0.8,
      position: [10, 20, 10],
      color: 0xffffff,
      castShadow: true,
    },
    {
      type: "AmbientLight",
      intensity: 0.4,
      color: 0x404040,
      position: [0, 0, 0],
    },
    {
      type: "HemisphereLight",
      intensity: 0.6,
      skyColor: 0x443388,
      groundColor: 0x382222,
      position: [0, 20, 0],
    },
  ],
};
