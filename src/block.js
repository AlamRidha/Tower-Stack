const THREE = require("three");

const config = require("./config");

class Block {
  constructor(lastBlock = null, shouldReplace = false) {
    this.MOVE_AMOUNT = 12;

    this.dimension = {};
    this.position = {};
    let color = null;
    let axis = null;

    const blockConfig = config.block;

    // set the dimensions from the target block, or defaults.
    let height, width, depth;
    let x, y, z;

    if (lastBlock) {
      width = lastBlock.dimension.width;
      height = lastBlock.dimension.height;
      depth = lastBlock.dimension.depth;

      x = lastBlock.position.x;
      z = lastBlock.position.z;

      if (shouldReplace === true) {
        y = lastBlock.position.y;

        color = lastBlock.color.getHex();
        axis = lastBlock.axis;
      } else {
        y = lastBlock.position.y + blockConfig.initHeight;
      }
    } else {
      width = blockConfig.initWidth;
      height = blockConfig.initHeight;
      depth = blockConfig.initDepth;

      x = 0;
      y = height;
      z = 0;
    }
    this.dimension.width = width;
    this.dimension.height = height;
    this.dimension.depth = depth;

    this.position.x = x;
    this.position.y = y;
    this.position.z = z;

    if (axis === null) {
      let random = Math.random();
      axis = random < 0.5 ? "x" : "z";
    }
    this.axis = axis;

    if (lastBlock && !shouldReplace) {
      this.position[axis] = (Math.random() > 0.5 ? 1 : -1) * this.MOVE_AMOUNT;
    }

    this.colorOffset = Math.round(Math.random() * 100);

    // Enhanced color generation with better palette
    const colorPalette = [
      0xff6b6b, 0x48dbfb, 0x1dd1a1, 0xf368e0, 0xff9ff3, 0xfeca57, 0x5f27cd,
      0x54a0ff, 0x00d2d3, 0xff9f43,
    ];

    // set color
    this.color = new THREE.Color(
      color === null
        ? colorPalette[Math.floor(Math.random() * colorPalette.length)]
        : color
    );

    // set direction
    let speed = blockConfig.initSpeed + blockConfig.acceleration;
    speed = Math.min(speed, blockConfig.maxSpeed);
    this.speed = -speed;
    this.direction = this.speed;

    // Enhanced geometry with better quality
    let geometry = new THREE.BoxGeometry(
      this.dimension.width,
      this.dimension.height,
      this.dimension.depth,
      2,
      2,
      2 // More segments for smoother appearance
    );

    geometry.applyMatrix(
      new THREE.Matrix4().makeTranslation(
        this.dimension.width / 2,
        this.dimension.height / 2,
        this.dimension.depth / 2
      )
    );

    // PERBAIKAN: Gunakan flatShading yang benar untuk versi THREE.js yang baru
    this.material = new THREE.MeshToonMaterial({
      color: this.color,
      flatShading: false, // Ganti shading dengan flatShading
      shininess: 30,
      specular: 0x222222,
    });

    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;

    this.mesh.position.set(this.position.x, this.position.y, this.position.z);
  }

  getAxis() {
    let dimensionAlongAxis = null;
    switch (this.axis) {
      case "x":
        dimensionAlongAxis = "width";
        break;
      case "z":
        dimensionAlongAxis = "depth";
    }
    return {
      axis: this.axis,
      dimensionAlongAxis,
    };
  }
}

class NormalBlock extends Block {
  constructor(lastBlock, shouldReplace = false) {
    super(lastBlock, shouldReplace);
  }

  reverseDirection() {
    this.direction = this.direction > 0 ? this.speed : Math.abs(this.speed);
  }

  tick(speed = 0) {
    let value = this.position[this.axis];
    if (value > this.MOVE_AMOUNT || value < -this.MOVE_AMOUNT) {
      this.reverseDirection();
    }
    this.position[this.axis] += this.direction + this.direction * speed;
    this.mesh.position[this.axis] = this.position[this.axis];
  }
}

class FallingBlock extends Block {
  constructor(lastBlock) {
    super(lastBlock, true);
    this.speed *= 2;
    this.direction = this.speed;

    // Add slight rotation variation for falling blocks
    this.rotationSpeed = {
      x: (Math.random() - 0.5) * 0.02,
      y: (Math.random() - 0.5) * 0.02,
      z: (Math.random() - 0.5) * 0.02,
    };
  }

  tick() {
    let value = this.position.y;
    this.position.y -= Math.abs(this.direction);

    // Enhanced rotation for falling blocks
    this.mesh.rotation.x += this.rotationSpeed.x;
    this.mesh.rotation.y += this.rotationSpeed.y;
    this.mesh.rotation.z += this.direction / 6 + this.rotationSpeed.z;

    this.mesh.position.y = this.position.y;
  }
}

module.exports = {
  NormalBlock,
  FallingBlock,
};
