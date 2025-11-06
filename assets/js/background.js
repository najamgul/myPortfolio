(function () {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas || typeof THREE === "undefined") {
        return;
    }

    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050818, 0.045);

    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 150);
    camera.position.set(0, 0, 36);

    const particleCount = 1600;
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i += 1) {
        const radius = 4 + Math.random() * 26;
        const angle = Math.random() * Math.PI * 2;
        const y = (Math.random() - 0.5) * 24;
        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = Math.sin(angle) * radius;
        scales[i] = 0.6 + Math.random() * 1.4;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    const basePositions = positions.slice(0);

    const material = new THREE.PointsMaterial({
        size: 0.55,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        color: new THREE.Color(0x64d5ff)
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const light = new THREE.PointLight(0x2278ff, 1.2, 180);
    light.position.set(-8, 12, 18);
    scene.add(light);

    const ambient = new THREE.AmbientLight(0x3a5aab, 0.45);
    scene.add(ambient);

    const clock = new THREE.Clock();
    let targetRotationX = 0;
    let targetRotationY = 0;

    const updateSize = () => {
        const width = window.innerWidth;
        const height = window.innerHeight;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    };

    const onPointerMove = (event) => {
        const normX = event.clientX / window.innerWidth - 0.5;
        const normY = event.clientY / window.innerHeight - 0.5;
        targetRotationY = normX * 0.6;
        targetRotationX = normY * 0.4;
    };

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const animate = () => {
        const delta = clock.getDelta();
        const elapsed = clock.elapsedTime;

        if (!prefersReducedMotion) {
            points.rotation.y += (targetRotationY - points.rotation.y) * 0.05 + delta * 0.04;
            points.rotation.x += (targetRotationX - points.rotation.x) * 0.05;
            const positionsAttribute = geometry.getAttribute("position");
            for (let i = 0; i < particleCount; i += 1) {
                const ix = i * 3;
                const iy = ix + 1;
                const iz = ix + 2;
                const wave = Math.sin(elapsed * 0.35 + basePositions[ix] * 0.12 + basePositions[iz] * 0.18);
                positionsAttribute.array[iy] = basePositions[iy] + wave * 0.35;
            }
            geometry.attributes.position.needsUpdate = true;
        }

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    window.addEventListener("pointermove", onPointerMove);

    animate();
})();
