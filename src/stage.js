const THREE = require("three");
const helper = require("./helper");
const config = require("./config");

class Stage {
  constructor() {
    // container
    this.container = document.getElementById("game");

    // scene
    this.scene = new THREE.Scene();

    // fog & background
    this.scene.fog = new THREE.Fog(0xa8c0ff, 10, 60); // Perbaiki format color

    // renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
    });

    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0xa8c0ff, 1); // Perbaiki format color

    if (this.container) this.container.appendChild(this.renderer.domElement);

    // camera
    const cameraConfig = config.camera;
    const aspect = window.innerWidth / window.innerHeight;
    const depth = cameraConfig.depth;
    this.camera = new THREE.OrthographicCamera(
      -depth * aspect,
      depth * aspect,
      depth,
      -depth,
      cameraConfig.near,
      cameraConfig.far
    );

    // Perbaiki inisialisasi camera position
    if (cameraConfig.position && Array.isArray(cameraConfig.position)) {
      this.camera.position.set(
        cameraConfig.position[0],
        cameraConfig.position[1],
        cameraConfig.position[2]
      );
    } else {
      this.camera.position.set(2, 2, 2);
    }

    // camera target
    this.cameraTarget = new THREE.Vector3();
    if (cameraConfig.lookAt && Array.isArray(cameraConfig.lookAt)) {
      this.cameraTarget.set(
        cameraConfig.lookAt[0],
        cameraConfig.lookAt[1],
        cameraConfig.lookAt[2]
      );
    }

    // lighting dari config
    this.setupLights();

    // Resize handling
    window.addEventListener("resize", () => this.onResize());
    this.onResize();
  }

  setupLights() {
    const lightsConfig = config.lights || [];

    lightsConfig.forEach((lightConfig) => {
      if (!lightConfig.type) return;

      const LightClass = THREE[lightConfig.type];
      if (!LightClass) {
        console.warn(`Light type ${lightConfig.type} not found in THREE`);
        return;
      }

      let light;

      // Handle different light types
      switch (lightConfig.type) {
        case "DirectionalLight":
          light = new LightClass(
            lightConfig.color || 0xffffff,
            lightConfig.intensity || 1
          );
          break;
        case "AmbientLight":
          light = new LightClass(
            lightConfig.color || 0x404040,
            lightConfig.intensity || 1
          );
          break;
        case "HemisphereLight":
          light = new LightClass(
            lightConfig.skyColor || 0x443388,
            lightConfig.groundColor || 0x382222,
            lightConfig.intensity || 1
          );
          break;
        default:
          light = new LightClass(
            lightConfig.color || 0xffffff,
            lightConfig.intensity || 1
          );
      }

      // Set position jika ada
      if (lightConfig.position && Array.isArray(lightConfig.position)) {
        light.position.set(
          lightConfig.position[0],
          lightConfig.position[1],
          lightConfig.position[2]
        );
      }

      // Set shadow properties jika ada
      if (lightConfig.castShadow && light.castShadow !== undefined) {
        light.castShadow = lightConfig.castShadow;
      }

      this.scene.add(light);
    });

    // Fallback lights jika config tidak berfungsi
    if (this.scene.children.filter((child) => child.isLight).length === 0) {
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
      this.scene.add(ambientLight);

      const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
      dirLight.position.set(10, 20, 10);
      this.scene.add(dirLight);
    }
  }

  setCamera(y, speed = 0.6) {
    // Simple camera animation tanpa TweenLite untuk sekarang
    this.camera.position.y = y + 4;
    this.cameraTarget.y = y;
  }

  onResize() {
    let viewSize = 30;
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    const aspect = window.innerWidth / window.innerHeight;

    this.camera.left = -viewSize * aspect;
    this.camera.right = viewSize * aspect;
    this.camera.top = viewSize;
    this.camera.bottom = -viewSize;
    this.camera.updateProjectionMatrix();
  }

  render() {
    this.camera.lookAt(this.cameraTarget);
    this.renderer.render(this.scene, this.camera);
  }

  add(elem) {
    this.scene.add(elem);
  }

  remove(elem) {
    this.scene.remove(elem);
  }
}

module.exports = Stage;
