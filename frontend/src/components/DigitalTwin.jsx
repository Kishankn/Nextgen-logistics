import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { AlertCircle, Battery, Gauge, MapPin, Truck, Warehouse as WhIcon, Sparkles } from 'lucide-react';

export default function DigitalTwin({ trucks = [], warehouses = [], shipments = [], simulationState }) {
  const mountRef = useRef(null);
  const canvas2DRef = useRef(null);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [glowMode, setGlowMode] = useState(true);
  const [telemetryLayer, setTelemetryLayer] = useState(true);
  
  // WebGL Fallback state
  const [webGlSupported, setWebGlSupported] = useState(true);

  // Sync simulationState in refs for render loop access
  const simStateRef = useRef(simulationState);
  useEffect(() => {
    simStateRef.current = simulationState;
  }, [simulationState]);

  // 1. WebGL THREE.JS INITIALIZATION
  useEffect(() => {
    if (!mountRef.current || !webGlSupported) return;

    let scene, camera, renderer, controls;
    let animationFrameId;

    try {
      // Get container dimensions with fallback to prevent NaN aspect ratios
      const width = mountRef.current.clientWidth || 800;
      const height = mountRef.current.clientHeight || 500;

      // SCENE & CAMERA
      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x06060c);
      scene.fog = new THREE.FogExp2(0x06060c, 0.05);

      camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 10, 16);

      // RENDERER
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      mountRef.current.appendChild(renderer.domElement);

      // CONTROLS
      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.maxPolarAngle = Math.PI / 2 - 0.05;
      controls.minDistance = 5;
      controls.maxDistance = 30;

      // LIGHTS
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.15);
      scene.add(ambientLight);

      const dirLight = new THREE.DirectionalLight(0x00e5ff, 1.0);
      dirLight.position.set(5, 15, 5);
      scene.add(dirLight);

      const pointLight = new THREE.PointLight(0xbd00ff, 1.5, 30);
      pointLight.position.set(0, 2, 0);
      scene.add(pointLight);

      // GRID FLOOR
      const gridHelper = new THREE.GridHelper(40, 40, 0x00e5ff, 0x112233);
      gridHelper.position.y = -0.01;
      scene.add(gridHelper);

      // WAREHOUSE NODES
      const warehouseNodes = {
        w_1: { name: 'Sector 7 Cyber-Hub', x: -6, z: -4, color: 0x00e5ff },
        w_2: { name: 'Quantum Dist Center', x: 6, z: 4, color: 0xff0055 },
        w_3: { name: 'Aero-Logistics Hub', x: 4, z: -5, color: 0xbd00ff },
        w_4: { name: 'Pacific Gate Terminal', x: -6, z: 5, color: 0x00ff66 }
      };

      const warehouseGroup = new THREE.Group();
      const warehouseMeshes = {};

      Object.entries(warehouseNodes).forEach(([id, node]) => {
        const geom = new THREE.BoxGeometry(1.2, 1.2, 1.2);
        const mat = new THREE.MeshStandardMaterial({
          color: node.color,
          roughness: 0.1,
          metalness: 0.8,
          transparent: true,
          opacity: 0.85,
          emissive: node.color,
          emissiveIntensity: 0.4
        });
        const box = new THREE.Mesh(geom, mat);
        box.position.set(node.x, 0.6, node.z);
        box.userData = { id, type: 'Warehouse', name: node.name };
        
        const wireGeom = new THREE.EdgesGeometry(geom);
        const wireMat = new THREE.LineBasicMaterial({ color: node.color, linewidth: 2 });
        const wireframe = new THREE.LineSegments(wireGeom, wireMat);
        box.add(wireframe);

        const beaconGeom = new THREE.SphereGeometry(0.12, 8, 8);
        const beaconMat = new THREE.MeshBasicMaterial({ color: node.color });
        const beacon = new THREE.Mesh(beaconGeom, beaconMat);
        beacon.position.set(0, 1.1, 0);
        box.add(beacon);

        warehouseGroup.add(box);
        warehouseMeshes[id] = box;
      });
      scene.add(warehouseGroup);

      // ROUTE PATHS
      const routesData = [
        { from: 'w_4', to: 'w_2', color: 0x00e5ff },
        { from: 'w_3', to: 'w_1', color: 0xbd00ff },
        { from: 'w_1', to: 'w_3', color: 0x00ff66 }
      ];

      routesData.forEach((route) => {
        const start = warehouseNodes[route.from];
        const end = warehouseNodes[route.to];
        if (start && end) {
          const points = [];
          points.push(new THREE.Vector3(start.x, 0.1, start.z));
          const midX = (start.x + end.x) / 2;
          const midZ = (start.z + end.z) / 2;
          points.push(new THREE.Vector3(midX, 1.2, midZ));
          points.push(new THREE.Vector3(end.x, 0.1, end.z));

          const curve = new THREE.CatmullRomCurve3(points);
          const curvePoints = curve.getPoints(50);
          const pathGeom = new THREE.BufferGeometry().setFromPoints(curvePoints);
          const pathMat = new THREE.LineBasicMaterial({ 
            color: route.color, 
            transparent: true,
            opacity: 0.6
          });
          const pathLine = new THREE.Line(pathGeom, pathMat);
          scene.add(pathLine);
        }
      });

      // TRUCK MESHES
      const truckGroup = new THREE.Group();
      const truckMeshes = {};
      const truckConfigs = {
        t_1: { label: 'T-101', color: 0x00ff66, size: 0.4 },
        t_2: { label: 'T-102', color: 0xff0055, size: 0.5 },
        t_3: { label: 'T-103', color: 0xffcc00, size: 0.4 },
        t_4: { label: 'T-205', color: 0x00e5ff, size: 0.5 }
      };

      Object.entries(truckConfigs).forEach(([id, config]) => {
        const geom = new THREE.BoxGeometry(config.size * 1.5, config.size * 0.8, config.size * 0.8);
        const mat = new THREE.MeshStandardMaterial({
          color: config.color,
          emissive: config.color,
          emissiveIntensity: 0.5,
          roughness: 0.2,
          metalness: 0.8
        });
        const truckMesh = new THREE.Mesh(geom, mat);
        truckMesh.userData = { id, type: 'Truck', label: config.label };
        
        const headlightGeom = new THREE.BoxGeometry(0.05, 0.05, 0.05);
        const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const lightL = new THREE.Mesh(headlightGeom, headlightMat);
        lightL.position.set(config.size * 0.75, 0, config.size * 0.35);
        const lightR = lightL.clone();
        lightR.position.z = -config.size * 0.35;
        truckMesh.add(lightL);
        truckMesh.add(lightR);

        truckGroup.add(truckMesh);
        truckMeshes[id] = truckMesh;
      });
      scene.add(truckGroup);

      // Warning Cone
      const warningSpriteMat = new THREE.MeshBasicMaterial({ color: 0xff0055, transparent: true, opacity: 0.9 });
      const warningGeom = new THREE.ConeGeometry(0.2, 0.5, 4);
      warningGeom.rotateX(Math.PI);
      const warningMesh = new THREE.Mesh(warningGeom, warningSpriteMat);
      warningMesh.visible = false;
      scene.add(warningMesh);

      // CLICK INTERACTION
      const raycaster = new THREE.Raycaster();
      const mouse = new THREE.Vector2();

      const handleCanvasClick = (event) => {
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects([...warehouseGroup.children, ...truckGroup.children]);

        if (intersects.length > 0) {
          const clickedObj = intersects[0].object;
          setSelectedEntity({
            id: clickedObj.userData.id,
            type: clickedObj.userData.type,
            name: clickedObj.userData.name || clickedObj.userData.label
          });
        } else {
          setSelectedEntity(null);
        }
      };

      renderer.domElement.addEventListener('click', handleCanvasClick);

      let clock = new THREE.Clock();
      let animTime = 0;

      const animate = () => {
        const delta = clock.getDelta();
        animTime += delta;
        
        const currentState = simStateRef.current;

        // Animate Warehouse Beacons
        warehouseGroup.children.forEach(w => {
          const beacon = w.children[1];
          if (beacon) {
            beacon.position.y = 1.1 + Math.sin(animTime * 4 + w.position.x) * 0.15;
          }
        });

        // 1. T-101 (Moving w_1 <--> w_3)
        const t1 = truckMeshes['t_1'];
        if (t1) {
          const pTokyo = warehouseNodes['w_1'];
          const pFrankfurt = warehouseNodes['w_3'];
          const tVal = (Math.sin(animTime * 0.15) + 1) / 2;
          const pos = new THREE.Vector3().lerpVectors(
            new THREE.Vector3(pTokyo.x, 0.3, pTokyo.z),
            new THREE.Vector3(pFrankfurt.x, 0.3, pFrankfurt.z),
            tVal
          );
          t1.position.copy(pos);
          t1.lookAt(new THREE.Vector3(pFrankfurt.x, 0.3, pFrankfurt.z));
          if (Math.cos(animTime * 0.15) < 0) {
            t1.lookAt(new THREE.Vector3(pTokyo.x, 0.3, pTokyo.z));
          }
        }

        // 2. T-103 Idle
        const t3 = truckMeshes['t_3'];
        if (t3) {
          const pNY = warehouseNodes['w_2'];
          t3.position.set(pNY.x - 1.2, 0.2, pNY.z - 0.5);
        }

        // 3. T-102 Stranded & T-205 Backup
        const t2 = truckMeshes['t_2'];
        const t4 = truckMeshes['t_4'];
        const pSF = warehouseNodes['w_4'];
        const pNY = warehouseNodes['w_2'];
        const breakLoc = new THREE.Vector3((pSF.x + pNY.x) / 2 - 1.0, 0.3, (pSF.z + pNY.z) / 2);

        if (currentState === 'normal') {
          if (t2) {
            const tVal = (Math.sin(animTime * 0.2) + 1) / 2;
            const pos = new THREE.Vector3().lerpVectors(
              new THREE.Vector3(pSF.x, 0.3, pSF.z),
              new THREE.Vector3(pNY.x, 0.3, pNY.z),
              tVal
            );
            t2.position.copy(pos);
            t2.lookAt(new THREE.Vector3(pNY.x, 0.3, pNY.z));
            t2.material.color.setHex(0x00ff66);
            t2.material.emissive.setHex(0x00ff66);
          }
          if (t4) {
            t4.position.set(pSF.x - 1.2, 0.2, pSF.z + 0.8);
          }
          warningMesh.visible = false;
        } 
        else if (currentState === 'disaster') {
          if (t2) {
            t2.position.copy(breakLoc);
            t2.material.color.setHex(0xff0055);
            t2.material.emissive.setHex(0xff0055);
            t2.rotation.y += 0.02;
          }
          if (t4) {
            t4.position.set(pSF.x - 1.2, 0.2, pSF.z + 0.8);
          }
          warningMesh.visible = true;
          warningMesh.position.copy(breakLoc).add(new THREE.Vector3(0, 1.2, 0));
          warningMesh.rotation.y += 0.05;
        } 
        else if (currentState === 'healed') {
          if (t2) {
            t2.position.copy(breakLoc);
            t2.material.color.setHex(0x555555);
            t2.material.emissive.setHex(0x222222);
          }
          if (t4) {
            const healTime = (animTime * 0.4) % 1;
            let targetPos = new THREE.Vector3();
            if (healTime < 0.4) {
              const localT = healTime / 0.4;
              targetPos.lerpVectors(new THREE.Vector3(pSF.x, 0.3, pSF.z), breakLoc, localT);
              t4.lookAt(breakLoc);
            } else {
              const localT = (healTime - 0.4) / 0.6;
              targetPos.lerpVectors(breakLoc, new THREE.Vector3(pNY.x, 0.3, pNY.z), localT);
              t4.lookAt(new THREE.Vector3(pNY.x, 0.3, pNY.z));
            }
            t4.position.copy(targetPos);
            t4.material.color.setHex(0x00e5ff);
            t4.material.emissive.setHex(0x00e5ff);
          }
          warningMesh.visible = false;
        }

        controls.update();
        renderer.render(scene, camera);
        animationFrameId = requestAnimationFrame(animate);
      };

      animate();

      const handleResize = () => {
        if (!mountRef.current) return;
        const w = mountRef.current.clientWidth || 800;
        const h = mountRef.current.clientHeight || 500;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        if (renderer && renderer.domElement) {
          renderer.domElement.removeEventListener('click', handleCanvasClick);
          if (mountRef.current && mountRef.current.contains(renderer.domElement)) {
            mountRef.current.removeChild(renderer.domElement);
          }
        }
        cancelAnimationFrame(animationFrameId);
        renderer.dispose();
      };
    } catch (err) {
      console.error("ThreeJS failed, enabling 2D Canvas Fallback:", err);
      setWebGlSupported(false);
    }
  }, [webGlSupported]);

  // 2. 2D VECTOR HUD RADAR FALLBACK ENGINE
  useEffect(() => {
    if (webGlSupported) return;

    const canvas = canvas2DRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animId;
    let t = 0;

    const nodes2D = {
      w_1: { name: 'Sector 7 Cyber-Hub (Tokyo)', x: 0.25, y: 0.3, color: '#00e5ff' },
      w_2: { name: 'Quantum Dist Center (NY)', x: 0.75, y: 0.7, color: '#ff0055' },
      w_3: { name: 'Aero-Logistics Hub (Frankfurt)', x: 0.65, y: 0.35, color: '#bd00ff' },
      w_4: { name: 'Pacific Gate Terminal (SF)', x: 0.3, y: 0.7, color: '#00ff66' }
    };

    const handleResize = () => {
      canvas.width = canvas.parentElement.clientWidth || 800;
      canvas.height = canvas.parentElement.clientHeight || 500;
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    const drawRadar = () => {
      ctx.fillStyle = '#06060c';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw cyber background grid lines
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.04)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }

      // Draw radar sweep circles
      ctx.strokeStyle = 'rgba(189, 0, 255, 0.08)';
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) * 0.3, 0, Math.PI * 2);
      ctx.stroke();

      // Get coordinates mapping function
      const getCoords = (node) => ({
        x: node.x * canvas.width,
        y: node.y * canvas.height
      });

      // Draw shipping routes laser lines
      const routes = [
        { from: 'w_4', to: 'w_2', color: 'rgba(0, 229, 255, 0.4)' },
        { from: 'w_3', to: 'w_1', color: 'rgba(189, 0, 255, 0.4)' },
        { from: 'w_1', to: 'w_3', color: 'rgba(0, 255, 102, 0.4)' }
      ];

      routes.forEach(route => {
        const start = getCoords(nodes2D[route.from]);
        const end = getCoords(nodes2D[route.to]);
        ctx.strokeStyle = route.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      });

      // Draw Warehouse nodes
      Object.entries(nodes2D).forEach(([id, node]) => {
        const coords = getCoords(node);
        ctx.shadowBlur = 10;
        ctx.shadowColor = node.color;
        ctx.fillStyle = node.color;
        ctx.beginPath();
        ctx.arc(coords.x, coords.y, 8, 0, Math.PI * 2);
        ctx.fill();

        // Label
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#E2E8F0';
        ctx.font = 'bold 9px Orbitron';
        ctx.fillText(node.name, coords.x - 40, coords.y - 14);
      });

      // Animate Trucks
      t += 0.015;
      const curState = simStateRef.current;

      // 1. T-101 oscillates Tokyo <-> Frankfurt
      const t1Start = getCoords(nodes2D['w_1']);
      const t1End = getCoords(nodes2D['w_3']);
      const t1Val = (Math.sin(t * 0.8) + 1) / 2;
      const t1X = t1Start.x + (t1End.x - t1Start.x) * t1Val;
      const t1Y = t1Start.y + (t1End.y - t1Start.y) * t1Val;
      drawTruckIcon(ctx, t1X, t1Y, '#00ff66', 'T-101');

      // 2. T-103 stays at New York
      const t3Pos = getCoords(nodes2D['w_2']);
      drawTruckIcon(ctx, t3Pos.x - 30, t3Pos.y - 15, '#ffcc00', 'T-103 (Idle)');

      // 3. T-102 Failure & T-205 Backup
      const sf = getCoords(nodes2D['w_4']);
      const ny = getCoords(nodes2D['w_2']);
      const breakdownX = (sf.x + ny.x) / 2;
      const breakdownY = (sf.y + ny.y) / 2;

      if (curState === 'normal') {
        const t2Val = (Math.sin(t * 0.9) + 1) / 2;
        const t2X = sf.x + (ny.x - sf.x) * t2Val;
        const t2Y = sf.y + (ny.y - sf.y) * t2Val;
        drawTruckIcon(ctx, t2X, t2Y, '#00e5ff', 'T-102');
        drawTruckIcon(ctx, sf.x - 20, sf.y + 15, '#64748B', 'T-205 (Standby)');
      } 
      else if (curState === 'disaster') {
        // T-102 Broken down
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ff0055';
        ctx.fillStyle = 'rgba(255, 0, 85, 0.15)';
        ctx.beginPath();
        ctx.arc(breakdownX, breakdownY, 20 + Math.sin(t * 5) * 5, 0, Math.PI * 2);
        ctx.fill();
        drawTruckIcon(ctx, breakdownX, breakdownY, '#ff0055', 'T-102 (BREAKDOWN)');
        drawTruckIcon(ctx, sf.x - 20, sf.y + 15, '#64748B', 'T-205 (Standby)');
      } 
      else if (curState === 'healed') {
        // T-102 offline
        drawTruckIcon(ctx, breakdownX, breakdownY, '#475569', 'T-102 (Disabled)');
        // T-205 drives
        const healT = (t * 1.5) % 1;
        let t4X, t4Y;
        if (healT < 0.4) {
          const innerT = healT / 0.4;
          t4X = sf.x + (breakdownX - sf.x) * innerT;
          t4Y = sf.y + (breakdownY - sf.y) * innerT;
        } else {
          const innerT = (healT - 0.4) / 0.6;
          t4X = breakdownX + (ny.x - breakdownX) * innerT;
          t4Y = breakdownY + (ny.y - breakdownY) * innerT;
        }
        drawTruckIcon(ctx, t4X, t4Y, '#00e5ff', 'T-205 (REROUTED)');
      }

      ctx.shadowBlur = 0;
      animId = requestAnimationFrame(drawRadar);
    };

    drawRadar();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, [webGlSupported]);

  const drawTruckIcon = (ctx, x, y, color, label) => {
    ctx.shadowBlur = 8;
    ctx.shadowColor = color;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 5, y - 4);
    ctx.lineTo(x + 7, y);
    ctx.lineTo(x - 5, y + 4);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#64748B';
    ctx.font = '9px monospace';
    ctx.fillText(label, x - 15, y + 14);
  };

  // Get details of selected entity
  const getSelectedEntityDetails = () => {
    if (!selectedEntity) return null;
    
    if (selectedEntity.type === 'Warehouse') {
      const w = warehouses.find(item => item._id === selectedEntity.id || item.id === selectedEntity.id) || {
        location: 'Telemetry Node', totalCapacity: 50000, usedCapacity: 35000, status: 'Active'
      };
      return (
        <div className="space-y-3">
          <div className="flex items-center gap-2 border-b border-cyber-border pb-2">
            <WhIcon className="text-cyber-blue h-5 w-5" />
            <h4 className="font-orbitron font-bold text-white text-sm">{selectedEntity.name}</h4>
          </div>
          <div className="text-xs space-y-1.5 font-mono">
            <p className="flex justify-between"><span className="text-gray-400">LOCATION:</span> <span className="text-white font-semibold">{w.location}</span></p>
            <p className="flex justify-between"><span className="text-gray-400">CAPACITY:</span> <span className="text-white font-semibold">{w.totalCapacity} sq ft</span></p>
            <p className="flex justify-between"><span className="text-gray-400">OCCUPIED:</span> <span className="text-white font-semibold">{w.usedCapacity} sq ft</span></p>
            <p className="flex justify-between"><span className="text-gray-400">STATUS:</span> <span className={`${w.status === 'Overloaded' ? 'text-cyber-pink shadow-cyber-pink' : 'text-cyber-green'} font-bold`}>{w.status}</span></p>
          </div>
          <div className="pt-2">
            <div className="w-full bg-black/40 h-2 rounded border border-cyber-border overflow-hidden">
              <div 
                className={`h-full ${w.status === 'Overloaded' ? 'bg-cyber-pink' : 'bg-cyber-blue'}`}
                style={{ width: `${Math.min(100, (w.usedCapacity / w.totalCapacity) * 100)}%` }}
              ></div>
            </div>
            <p className="text-[9px] text-right mt-1 font-mono text-gray-500">{((w.usedCapacity / w.totalCapacity) * 100).toFixed(1)}% Capacity Used</p>
          </div>
        </div>
      );
    } else {
      const t = trucks.find(item => item._id === selectedEntity.id || item.id === selectedEntity.id) || {
        licensePlate: selectedEntity.name, model: 'Autonomous EV Cruiser', status: 'Transit', currentLocation: 'Nevada HWY 50'
      };
      const isStranded = t.status === 'Breakdown';

      return (
        <div className="space-y-3">
          <div className="flex items-center gap-2 border-b border-cyber-border pb-2">
            <Truck className="text-cyber-purple h-5 w-5" />
            <h4 className="font-orbitron font-bold text-white text-sm">{t.model} ({t.licensePlate})</h4>
          </div>
          {isStranded && (
            <div className="flex items-center gap-2 rounded border border-cyber-pink/20 bg-cyber-pink/5 p-2 text-xs text-cyber-pink font-mono animate-pulse">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>DRIVETRAIN DISRUPTED - STRANDED</span>
            </div>
          )}
          <div className="text-xs space-y-1.5 font-mono">
            <p className="flex justify-between"><span className="text-gray-400">POSITION:</span> <span className="text-white font-semibold">{t.currentLocation}</span></p>
            <p className="flex justify-between"><span className="text-gray-400">CARGO WEIGHT:</span> <span className="text-white font-semibold">{t.usedCapacity || 0} tons / {t.capacity}t max</span></p>
            <p className="flex justify-between">
              <span className="text-gray-400">TELEMETRY:</span> 
              <span className={`${isStranded ? 'text-cyber-pink' : 'text-cyber-green'} font-bold`}>{t.status}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 text-[10px] font-mono">
            <div className="border border-white/5 bg-black/20 p-2 rounded flex flex-col gap-1">
              <Battery className={`h-4 w-4 ${isStranded ? 'text-red-500' : 'text-cyber-green'}`} />
              <span className="text-gray-500">BATTERY</span>
              <span className="text-white font-bold">{isStranded ? '0%' : '84.2%'}</span>
            </div>
            <div className="border border-white/5 bg-black/20 p-2 rounded flex flex-col gap-1">
              <Gauge className="h-4 w-4 text-cyber-blue" />
              <span className="text-gray-500">CORE TEMP</span>
              <span className="text-white font-bold">{isStranded ? '104°C' : '42°C'}</span>
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="relative h-[calc(100vh-140px)] w-full rounded-xl overflow-hidden border border-cyber-border glass-panel">
      {/* 3D WebGL Canvas Container */}
      {webGlSupported ? (
        <div ref={mountRef} className="absolute inset-0 z-0 h-full w-full" />
      ) : (
        /* 2D Canvas Radar Grid Backup */
        <canvas ref={canvas2DRef} className="absolute inset-0 z-0 h-full w-full" />
      )}

      {/* Cyber HUD Overlay Details */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none flex flex-col gap-2">
        <div className="rounded border border-cyber-blue/30 bg-black/60 px-3 py-1.5 pointer-events-auto backdrop-blur-sm">
          <h2 className="font-orbitron font-black text-xs text-white tracking-widest flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-cyber-blue shadow-[0_0_6px_#00E5FF] animate-pulse"></span>
            DIGITAL TWIN {webGlSupported ? '3D MATRIX' : '2D RADAR FALLBACK'} v1.0
          </h2>
        </div>

        {!webGlSupported && (
          <div className="rounded border border-cyber-purple/40 bg-cyber-purple/10 px-3 py-1 pointer-events-auto backdrop-blur-sm text-[9px] font-mono text-cyber-purple flex items-center gap-1.5 animate-pulse">
            <Sparkles className="h-3.5 w-3.5" />
            <span>WebGL unavailable. Engaging 2D Vector Core.</span>
          </div>
        )}

        {/* Legend */}
        <div className="rounded border border-white/5 bg-black/75 px-3 py-2 pointer-events-auto backdrop-blur-sm text-[10px] font-mono space-y-1 text-gray-400">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-cyber-blue"></span>
            <span>Active Warehouses</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-cyber-green"></span>
            <span>Autonomous EV Trucks (Nominal)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-cyber-pink"></span>
            <span>Breakdown Stranded Vehicle</span>
          </div>
        </div>
      </div>

      {/* Map Control Toggle */}
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        {webGlSupported && (
          <button 
            onClick={() => setGlowMode(!glowMode)}
            className={`px-3 py-1 text-[10px] font-orbitron font-semibold border rounded transition ${glowMode ? 'border-cyber-blue bg-cyber-blue/10 text-cyber-blue' : 'border-white/10 bg-black/60 text-gray-400'}`}
          >
            GLOW FX: {glowMode ? 'ON' : 'OFF'}
          </button>
        )}
        <button 
          onClick={() => setTelemetryLayer(!telemetryLayer)}
          className={`px-3 py-1 text-[10px] font-orbitron font-semibold border rounded transition ${telemetryLayer ? 'border-cyber-purple bg-cyber-purple/10 text-cyber-purple' : 'border-white/10 bg-black/60 text-gray-400'}`}
        >
          HUD LAYER: {telemetryLayer ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Interactive Entity Telemetry Drawer */}
      {telemetryLayer && (
        <div className="absolute bottom-4 left-4 z-10 w-80 glass-panel-purple p-4 rounded-lg border border-cyber-purple/30 bg-[#06060c]/85">
          {selectedEntity ? (
            getSelectedEntityDetails()
          ) : (
            <div className="text-center py-6 text-gray-500 font-mono text-xs font-semibold uppercase">
              <MapPin className="h-6 w-6 mx-auto mb-2 text-cyber-purple animate-bounce" />
              <span>Select any node or vehicle to inspect telemetry feedback.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
