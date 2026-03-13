import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

(function () {
  var container = document.getElementById('stadium-3d-container');
  var canvas = document.getElementById('stadium-3d-canvas');
  if (!container || !canvas) return;

  var scene, camera, renderer, controls, animationId;
  var isInitialized = false;

  function init3DStadium() {
    if (isInitialized) return;
    isInitialized = true;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe2e8ef);
    scene.fog = new THREE.Fog(0xe2e8ef, 15, 35);

    camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 12, 18);
    camera.lookAt(0, 0, 0);

    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    // reduce pixel ratio on mobile for better performance
    var maxPixelRatio = window.innerWidth <= 768 ? 1 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxPixelRatio));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 12;
    controls.maxDistance = 35;
    controls.maxPolarAngle = Math.PI * 0.48;

    var ambient = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambient);
    var sun = new THREE.DirectionalLight(0xffffff, 1.0);
    sun.position.set(15, 25, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.left = -20;
    sun.shadow.camera.right = 20;
    sun.shadow.camera.top = 20;
    sun.shadow.camera.bottom = -20;
    scene.add(sun);

    // Subtle blue rim light for the "night/modern" metal look
    var rimLight = new THREE.PointLight(0x4488ff, 0.5);
    rimLight.position.set(-15, 10, -15);
    scene.add(rimLight);

    // -------------------------------------------------------------
    // STADIUM GEOMETRY: SANTIAGO BERNABÉU (Low-Poly)
    // -------------------------------------------------------------
    var pitchWidth = 2.4; 
    var pitchLength = 3.6; 
    var cornerRadius = 0.2;

    // 1. The green pitch (Rectangular with rounded corners)
    var pitchShape = createRoundedRect(pitchWidth, pitchLength, cornerRadius);
    var pitchGeom = new THREE.ShapeGeometry(pitchShape);
    var pitchMat = new THREE.MeshLambertMaterial({ color: 0x245a27 }); // Dark pitch green
    var pitch = new THREE.Mesh(pitchGeom, pitchMat);
    pitch.rotation.x = -Math.PI / 2;
    pitch.receiveShadow = true;
    scene.add(pitch);

    // 2. Pitch Lines (White markings)
    var lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 });
    var lineMatSolid = new THREE.MeshBasicMaterial({ color: 0xffffff });
    
    // Outer boundary
    var boundaryGeom = new THREE.EdgesGeometry(new THREE.ShapeGeometry(createRoundedRect(pitchWidth - 0.1, pitchLength - 0.1, 0.1)));
    var boundaryLine = new THREE.LineSegments(boundaryGeom, lineMat);
    boundaryLine.position.y = 0.01;
    pitch.add(boundaryLine);

    // Center line
    var centerLineGeom = new THREE.PlaneGeometry(pitchWidth - 0.1, 0.02);
    var centerLine = new THREE.Mesh(centerLineGeom, lineMatSolid);
    centerLine.position.y = 0.01;
    pitch.add(centerLine);

    // Center circle
    var centerCircleGeom = new THREE.RingGeometry(0.3, 0.32, 32);
    var centerCircle = new THREE.Mesh(centerCircleGeom, lineMatSolid);
    centerCircle.position.y = 0.01;
    pitch.add(centerCircle);

    // Penalty areas
    var boxW = 1.0; var boxH = 0.4;
    var penBoxGeom = new THREE.EdgesGeometry(new THREE.PlaneGeometry(boxW, boxH));
    var penBox1 = new THREE.LineSegments(penBoxGeom, lineMat);
    penBox1.position.set(0, (pitchLength/2 - 0.05) - boxH/2, 0.01);
    pitch.add(penBox1);
    var penBox2 = new THREE.LineSegments(penBoxGeom, lineMat);
    penBox2.position.set(0, -(pitchLength/2 - 0.05) + boxH/2, 0.01);
    pitch.add(penBox2);


    // 3. The Tiers (Gradins bleus)
    // We create an outer shape and cut a hole in it for the pitch.
    function createTier(innerW, innerL, thickness, height, yPos, colorHex) {
      var outerW = innerW + thickness * 2;
      var outerL = innerL + thickness * 2;
      
      var outerShape = createRoundedRect(outerW, outerL, 0.4);
      var holePath = createRoundedRect(innerW, innerL, 0.2);
      outerShape.holes.push(holePath);

      var extrudeSettings = { depth: height, bevelEnabled: false };
      var geom = new THREE.ExtrudeGeometry(outerShape, extrudeSettings);
      var mat = new THREE.MeshLambertMaterial({ color: colorHex });
      var mesh = new THREE.Mesh(geom, mat);
      
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = yPos;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    }

    var baseBlue1 = 0x0a2f54;
    var baseBlue2 = 0x164c80;
    var baseBlue3 = 0x1a5a8e;
    
    // Tier 1 (Grada Baja & Alta)
    var tier1 = createTier(pitchWidth + 0.3, pitchLength + 0.3, 0.4, 0.3, 0, baseBlue1);
    scene.add(tier1);
    
    // Tier 2 (VIP Box level)
    var tier2 = createTier(pitchWidth + 1.1, pitchLength + 1.1, 0.1, 0.1, 0.3, 0xb88e23);
    scene.add(tier2);

    // Tier 3 (1er & 2ème Amphithéâtre)
    var tier3 = createTier(pitchWidth + 1.3, pitchLength + 1.3, 0.6, 0.6, 0.4, baseBlue2);
    scene.add(tier3);

    // Tier 4 (3ème & 4ème Amphithéâtre)
    var tier4 = createTier(pitchWidth + 2.4, pitchLength + 2.4, 0.6, 0.6, 1.0, baseBlue3);
    scene.add(tier4);

    // 4. Modern Roof exterior (Metallic shell with an oval/rectangular opening)
    var roofInnerW = pitchWidth + 0.6;
    var roofInnerL = pitchLength + 0.6;
    var roofOuterW = pitchWidth + 3.2; // Overhangs the stands
    var roofOuterL = pitchLength + 3.2;

    var roofShape = createRoundedRect(roofOuterW, roofOuterL, 0.6);
    var roofHole = createRoundedRect(roofInnerW, roofInnerL, 0.4);
    roofShape.holes.push(roofHole);
    
    var roofGeom = new THREE.ExtrudeGeometry(roofShape, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 2 });
    var roofMat = new THREE.MeshStandardMaterial({ 
      color: 0xe2e8ef, // brighter metallic white/silver
      metalness: 0.8,
      roughness: 0.2
    });
    var roof = new THREE.Mesh(roofGeom, roofMat);
    roof.rotation.x = -Math.PI / 2;
    roof.position.y = 1.6; // Higher for more tiers
    roof.castShadow = true;
    roof.receiveShadow = true;
    scene.add(roof);

    // Exterior facade (walls dropping down from the roof)
    var facadeHole = createRoundedRect(pitchWidth + 2.8, pitchLength + 2.8, 0.3);
    var facadeShape = createRoundedRect(roofOuterW, roofOuterL, 0.6);
    facadeShape.holes.push(facadeHole);
    var facadeExtrude = new THREE.ExtrudeGeometry(facadeShape, { depth: 1.6, bevelEnabled: false});
    var facadeMat = new THREE.MeshStandardMaterial({ 
      color: 0xbbc4ce, 
      metalness: 0.9, 
      roughness: 0.1,
      name: 'facadeMain'
    });
    var facade = new THREE.Mesh(facadeExtrude, facadeMat);
    facade.rotation.x = -Math.PI / 2;
    facade.position.y = 0;
    facade.castShadow = true;
    facade.receiveShadow = true;
    scene.add(facade);

    // Facade Slats (Horizontal lines)
    var slatMat = new THREE.MeshStandardMaterial({ color: 0x8e949a, metalness: 0.5, roughness: 0.5 });
    for(var i = 1; i < 8; i++) {
      var h = i * 0.2;
      var slatGeom = new THREE.ExtrudeGeometry(facadeShape, { depth: 0.02, bevelEnabled: false});
      var slat = new THREE.Mesh(slatGeom, slatMat);
      slat.rotation.x = -Math.PI / 2;
      slat.position.y = h;
      slat.scale.set(1.005, 1.005, 1); // slightly larger than facade
      scene.add(slat);
    }

    // Corner Towers (The 4 iconic cylindrical towers)
    var towerGeom = new THREE.CylinderGeometry(0.4, 0.45, 1.6, 16);
    var towerMat = new THREE.MeshStandardMaterial({ color: 0xcfd1d4, metalness: 0.8, roughness: 0.2 });
    var towerCoords = [
      { x: roofOuterW/2 - 0.2, z: roofOuterL/2 - 0.2 },
      { x: -roofOuterW/2 + 0.2, z: roofOuterL/2 - 0.2 },
      { x: roofOuterW/2 - 0.2, z: -roofOuterL/2 + 0.2 },
      { x: -roofOuterW/2 + 0.2, z: -roofOuterL/2 + 0.2 }
    ];
    towerCoords.forEach(function(coord) {
      var tower = new THREE.Mesh(towerGeom, towerMat);
      tower.position.set(coord.x, 0.8, coord.z);
      tower.castShadow = true;
      tower.receiveShadow = true;
      scene.add(tower);
    });

    // 360 LED Scoreboard Strip (Glowing ring near the top)
    var scoreboardHole = createRoundedRect(roofOuterW - 0.2, roofOuterL - 0.2, 0.5);
    var scoreboardShape = createRoundedRect(roofOuterW + 0.05, roofOuterL + 0.05, 0.6);
    scoreboardShape.holes.push(scoreboardHole);
    var scoreboardGeom = new THREE.ExtrudeGeometry(scoreboardShape, { depth: 0.15, bevelEnabled: false});
    var scoreboardMat = new THREE.MeshStandardMaterial({ 
      color: 0x000000,
      emissive: 0x4488ff,
      emissiveIntensity: 2.0
    });
    var scoreboard = new THREE.Mesh(scoreboardGeom, scoreboardMat);
    scoreboard.rotation.x = -Math.PI / 2;
    scoreboard.position.y = 1.45;
    scene.add(scoreboard);


    // 5. Environmental Base (Esplanade outside)
    var groundGeom = new THREE.CircleGeometry(15, 64);
    var groundMat = new THREE.MeshStandardMaterial({ 
      color: 0x9ba4af,
      roughness: 0.8,
      metalness: 0.2
    });
    var ground = new THREE.Mesh(groundGeom, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    scene.add(ground);

    // Decorative Plaza lines
    var plazaLines = new THREE.GridHelper(30, 30, 0x888888, 0xcccccc);
    plazaLines.position.y = -0.04;
    scene.add(plazaLines);

    // Utility: draw centered rectangular paths with rounded corners
    function createRoundedRect(width, length, radius) {
      var shape = new THREE.Shape();
      var x = -width/2, y = -length/2;
      shape.moveTo( x, y + radius );
      shape.lineTo( x, y + length - radius );
      shape.quadraticCurveTo( x, y + length, x + radius, y + length );
      shape.lineTo( x + width - radius, y + length );
      shape.quadraticCurveTo( x + width, y + length, x + width, y + length - radius );
      shape.lineTo( x + width, y + radius );
      shape.quadraticCurveTo( x + width, y, x + width - radius, y );
      shape.lineTo( x + radius, y );
      shape.quadraticCurveTo( x, y, x, y + radius );
      return shape;
    }
    // -------------------------------------------------------------

    window.addEventListener('resize', onResize);
    onResize();
    animate();
  }

  function onResize() {
    if (!container || !container.parentElement || !camera || !renderer) return;
    var width = container.clientWidth;
    var height = Math.min(420, Math.max(280, width * 0.65));
    canvas.width = width;
    canvas.height = height;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  function animate() {
    animationId = requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }

  // check if we are on a small screen
  var isMobile = window.innerWidth <= 768;
  
  if (isMobile) {
    // Force 2D view on mobile by default to save resources
    var stadiumTabs = document.querySelectorAll('.stadium-tab');
    var stadium3dWrapper = document.querySelector('.stadium-view-3d-wrapper');
    var stadium2dWrapper = document.querySelector('.stadium-view-2d-wrapper');
    
    if (stadiumTabs.length && stadium3dWrapper && stadium2dWrapper) {
      stadiumTabs.forEach(function(t) {
        t.classList.toggle('active', t.getAttribute('data-view') === '2d');
        t.setAttribute('aria-pressed', t.getAttribute('data-view') === '2d' ? 'true' : 'false');
      });
      stadium3dWrapper.setAttribute('data-visible', 'false');
      stadium2dWrapper.setAttribute('data-visible', 'true');
    }

    // only init 3D if the 3D tab is clicked
    stadiumTabs.forEach(function(tab) {
      if(tab.getAttribute('data-view') === '3d') {
        tab.addEventListener('click', function() {
          init3DStadium();
        });
      }
    });

  } else {
    // on desktop, init normally
    init3DStadium();
  }

})();
