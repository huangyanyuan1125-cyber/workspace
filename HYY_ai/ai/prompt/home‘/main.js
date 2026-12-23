(() => {
    "use strict";

    // ==========================================
    // 1. 基础配置
    // ==========================================

    const SIZE = 8;
    const STORAGE_PREFIX = "mini_world_v1_slot_";
    const HINT_KEY = "mini_world_hint_seen";

    const WORLD_NAMES = {
        1: "世界 01 · 初始村庄",
        2: "世界 02 · 森林世界",
        3: "世界 03 · 湖畔世界"
    };

    const VALID_TERRAINS = ["grass", "path", "water", "stone"];
    const VALID_KINDS = [null, "tree", "house"];

    const container = document.getElementById("scene-container");
    const worldSelect = document.getElementById("worldSelect");
    const resetBtn = document.getElementById("resetBtn");
    const clearBtn = document.getElementById("clearBtn");
    const mapCanvas = document.getElementById("minimap");
    const mapCtx = mapCanvas.getContext("2d");
    const toast = document.getElementById("toast");

    let activeSlot = 1;
    let currentTool = "grass";

    let world = createEmptyWorld();
    let saveTimer = null;
    let toastTimer = null;
    let storageAvailable = true;
    let storageWarningShown = false;

    const worldCache = {};

    // ==========================================
    // 2. Three.js 场景初始化
    // ==========================================

    const scene = new THREE.Scene();

    scene.background = null;

    const camera = new THREE.PerspectiveCamera(
        40,
        window.innerWidth / window.innerHeight,
        0.1,
        100
    );

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true
    });

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 2)
    );

    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );

    renderer.setClearColor(0x000000, 0);

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.outputEncoding = THREE.sRGBEncoding;

    container.appendChild(renderer.domElement);

    // 相机参数
    let cameraRadius = 13;
    let cameraTheta = Math.PI / 4;
    let cameraPhi = 0.92;

    function updateCamera() {

        camera.position.x =
            cameraRadius *
            Math.sin(cameraPhi) *
            Math.sin(cameraTheta);

        camera.position.y =
            cameraRadius * Math.cos(cameraPhi);

        camera.position.z =
            cameraRadius *
            Math.sin(cameraPhi) *
            Math.cos(cameraTheta);

        camera.lookAt(0, 0, 0);
    }

    updateCamera();

    // ==========================================
    // 3. 光照系统
    // ==========================================

    const hemisphereLight = new THREE.HemisphereLight(
        0xffffff,
        0x82906b,
        0.95
    );

    scene.add(hemisphereLight);

    const ambientLight = new THREE.AmbientLight(
        0xffffff,
        0.25
    );

    scene.add(ambientLight);

    const sun = new THREE.DirectionalLight(
        0xfff0d5,
        1.35
    );

    sun.position.set(7, 12, 8);

    sun.castShadow = true;

    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;

    sun.shadow.camera.left = -10;
    sun.shadow.camera.right = 10;
    sun.shadow.camera.top = 10;
    sun.shadow.camera.bottom = -10;

    sun.shadow.bias = -0.0005;
    sun.shadow.radius = 5;

    scene.add(sun);

    // ==========================================
    // 4. 材质系统
    // ==========================================

    const terrainMaterials = {

        grass: new THREE.MeshStandardMaterial({
            color: 0x70b957,
            roughness: 0.95
        }),

        path: new THREE.MeshStandardMaterial({
            color: 0xb88a5d,
            roughness: 1
        }),

        water: new THREE.MeshStandardMaterial({
            color: 0x43b9db,
            roughness: 0.35,
            metalness: 0.05
        }),

        stone: new THREE.MeshStandardMaterial({
            color: 0x929a9b,
            roughness: 0.95
        })

    };

    const treeMaterials = {

        trunk: new THREE.MeshStandardMaterial({
            color: 0x805333,
            roughness: 1
        }),

        leaves: new THREE.MeshStandardMaterial({
            color: 0x398d4c,
            roughness: 0.9
        }),

        leaves2: new THREE.MeshStandardMaterial({
            color: 0x63aa52,
            roughness: 0.9
        })

    };

    const houseWallMaterials = [
        new THREE.MeshStandardMaterial({ color: 0xf1c47d }),
        new THREE.MeshStandardMaterial({ color: 0xe99f91 }),
        new THREE.MeshStandardMaterial({ color: 0xd3b7e9 })
    ];

    const houseRoofMaterials = [
        new THREE.MeshStandardMaterial({ color: 0xc75f48 }),
        new THREE.MeshStandardMaterial({ color: 0x537b9b }),
        new THREE.MeshStandardMaterial({ color: 0x789d55 })
    ];

    const doorMaterial = new THREE.MeshStandardMaterial({
        color: 0x754c35
    });

    const windowMaterial = new THREE.MeshStandardMaterial({
        color: 0xa9dced,
        roughness: 0.3
    });

    // ==========================================
    // 5. 世界数据
    // ==========================================

    function createEmptyWorld() {

        return Array.from(
            { length: SIZE },
            () => Array.from(
                { length: SIZE },
                () => ({
                    terrain: "grass",
                    kind: null
                })
            )
        );
    }

    function cloneWorld(source) {

        return source.map(row =>
            row.map(cell => ({ ...cell }))
        );
    }

    function normalizeWorld(data) {

        if (
            !Array.isArray(data) ||
            data.length !== SIZE
        ) {
            return null;
        }

        const result = createEmptyWorld();

        for (let x = 0; x < SIZE; x++) {

            if (
                !Array.isArray(data[x]) ||
                data[x].length !== SIZE
            ) {
                return null;
            }

            for (let z = 0; z < SIZE; z++) {

                const cell = data[x][z] || {};

                const terrain = VALID_TERRAINS.includes(
                    cell.terrain
                ) ? cell.terrain : "grass";

                const kind = VALID_KINDS.includes(
                    cell.kind
                ) ? cell.kind : null;

                result[x][z] = {
                    terrain,
                    kind: terrain === "water" ? null : kind
                };
            }
        }

        return result;
    }

    // ==========================================
    // 6. 3D 模型底座和网格
    // ==========================================

    const baseMaterial = new THREE.MeshStandardMaterial({
        color: 0xd8c9a9,
        roughness: 0.9
    });

    const base = new THREE.Mesh(
        new THREE.BoxGeometry(8.5, 0.12, 8.5),
        baseMaterial
    );

    base.position.y = -0.34;
    base.receiveShadow = true;

    scene.add(base);

    const platform = new THREE.Mesh(
        new THREE.BoxGeometry(8.3, 0.2, 8.3),
        new THREE.MeshStandardMaterial({
            color: 0xe6d9bd,
            roughness: 1
        })
    );

    platform.position.y = -0.22;
    platform.receiveShadow = true;

    scene.add(platform);

    const tileGeometry = new THREE.BoxGeometry(
        0.98,
        0.12,
        0.98
    );

    const tileMeshes = Array.from(
        { length: SIZE },
        () => Array(SIZE).fill(null)
    );

    const decorationGroups = Array.from(
        { length: SIZE },
        () => Array(SIZE).fill(null)
    );

    const flatTileMeshes = [];

    function createGrid() {

        for (let x = 0; x < SIZE; x++) {

            for (let z = 0; z < SIZE; z++) {

                const tile = new THREE.Mesh(
                    tileGeometry,
                    terrainMaterials.grass
                );

                tile.position.set(
                    x - 3.5,
                    -0.06,
                    z - 3.5
                );

                tile.receiveShadow = true;

                tile.userData = { x, z };

                scene.add(tile);

                tileMeshes[x][z] = tile;

                flatTileMeshes.push(tile);
            }
        }
    }

    createGrid();

    // ==========================================
    // 7. 3D 物体工厂
    // ==========================================

    function createMesh(
        geometry,
        material,
        castShadow = true
    ) {

        const mesh = new THREE.Mesh(
            geometry,
            material
        );

        mesh.castShadow = castShadow;
        mesh.receiveShadow = true;

        return mesh;
    }

    // 树木模型
    function createTree(x, z) {

        const group = new THREE.Group();

        const trunk = createMesh(
            new THREE.CylinderGeometry(
                0.09,
                0.13,
                0.48,
                7
            ),
            treeMaterials.trunk
        );

        trunk.position.y = 0.24;

        group.add(trunk);

        const lowerLeaves = createMesh(
            new THREE.ConeGeometry(
                0.43,
                0.68,
                7
            ),
            treeMaterials.leaves
        );

        lowerLeaves.position.y = 0.67;

        group.add(lowerLeaves);

        const upperLeaves = createMesh(
            new THREE.ConeGeometry(
                0.32,
                0.56,
                7
            ),
            treeMaterials.leaves2
        );

        upperLeaves.position.y = 0.99;

        group.add(upperLeaves);

        group.position.set(
            x - 3.5,
            0,
            z - 3.5
        );

        return group;
    }

    // 房屋模型
    function createHouse(x, z) {

        const group = new THREE.Group();

        const index = (x + z) % 3;

        // 墙体
        const body = createMesh(
            new THREE.BoxGeometry(
                0.64,
                0.52,
                0.64
            ),
            houseWallMaterials[index]
        );

        body.position.y = 0.26;

        group.add(body);

        // 屋顶
        const roof = createMesh(
            new THREE.ConeGeometry(
                0.52,
                0.58,
                4
            ),
            houseRoofMaterials[index]
        );

        roof.position.y = 0.78;
        roof.rotation.y = Math.PI / 4;

        group.add(roof);

        // 房门
        const door = createMesh(
            new THREE.BoxGeometry(
                0.15,
                0.29,
                0.025
            ),
            doorMaterial
        );

        door.position.set(
            0,
            0.145,
            0.326
        );

        group.add(door);

        // 两扇窗户
        [-0.21, 0.21].forEach(offset => {

            const windowMesh = createMesh(
                new THREE.BoxGeometry(
                    0.13,
                    0.13,
                    0.025
                ),
                windowMaterial
            );

            windowMesh.position.set(
                offset,
                0.35,
                0.326
            );

            group.add(windowMesh);
        });

        // 烟囱
        const chimney = createMesh(
            new THREE.CylinderGeometry(
                0.06,
                0.06,
                0.25,
                6
            ),
            doorMaterial
        );

        chimney.position.set(
            0.19,
            0.88,
            -0.14
        );

        group.add(chimney);

        group.position.set(
            x - 3.5,
            0,
            z - 3.5
        );

        return group;
    }

    // ==========================================
    // 8. 单元格视觉更新
    // ==========================================

    function renderCell(x, z) {

        const cell = world[x][z];

        // 更新地形
        tileMeshes[x][z].material =
            terrainMaterials[cell.terrain];

        // 删除旧物体
        const oldGroup = decorationGroups[x][z];

        if (oldGroup) {

            scene.remove(oldGroup);

            decorationGroups[x][z] = null;
        }

        // 创建新物体
        let group = null;

        if (cell.kind === "tree") {

            group = createTree(x, z);

        } else if (cell.kind === "house") {

            group = createHouse(x, z);

        }

        if (group) {

            scene.add(group);

            decorationGroups[x][z] = group;
        }
    }

    // ==========================================
    // 9. 统一数据修改入口 setCell
    // ==========================================

    function setCell(x, z, patch) {

        if (
            x < 0 || x >= SIZE ||
            z < 0 || z >= SIZE
        ) {
            return;
        }

        const next = Object.assign(
            {},
            world[x][z],
            patch
        );

        if (!VALID_TERRAINS.includes(next.terrain)) {
            return;
        }

        if (!VALID_KINDS.includes(next.kind)) {
            return;
        }

        // 水域不能放置建筑或树木
        if (next.terrain === "water") {
            next.kind = null;
        }

        world[x][z] = next;

        renderCell(x, z);

        updateMiniMap();

        scheduleSave();
    }

    function renderWorld() {

        for (let x = 0; x < SIZE; x++) {

            for (let z = 0; z < SIZE; z++) {

                renderCell(x, z);
            }
        }

        updateMiniMap();
    }

    // ==========================================
    // 10. 小地图
    // ==========================================

    const mapColors = {
        grass: "#70b957",
        path: "#b88a5d",
        water: "#43b9db",
        stone: "#929a9b"
    };

    function updateMiniMap() {

        const size = mapCanvas.width / SIZE;

        mapCtx.clearRect(
            0,
            0,
            mapCanvas.width,
            mapCanvas.height
        );

        for (let x = 0; x < SIZE; x++) {

            for (let z = 0; z < SIZE; z++) {

                const cell = world[x][z];

                const px = x * size;
                const py = z * size;

                // 地形
                mapCtx.fillStyle =
                    mapColors[cell.terrain];

                mapCtx.fillRect(
                    px + 1,
                    py + 1,
                    size - 2,
                    size - 2
                );

                // 树木剪影
                if (cell.kind === "tree") {

                    mapCtx.fillStyle = "#286a38";

                    mapCtx.beginPath();

                    mapCtx.moveTo(
                        px + size * 0.5,
                        py + size * 0.15
                    );

                    mapCtx.lineTo(
                        px + size * 0.17,
                        py + size * 0.77
                    );

                    mapCtx.lineTo(
                        px + size * 0.83,
                        py + size * 0.77
                    );

                    mapCtx.closePath();
                    mapCtx.fill();

                }

                // 房屋剪影
                if (cell.kind === "house") {

                    mapCtx.fillStyle = "#a94e40";

                    mapCtx.beginPath();

                    mapCtx.moveTo(
                        px + size * 0.12,
                        py + size * 0.48
                    );

                    mapCtx.lineTo(
                        px + size * 0.5,
                        py + size * 0.17
                    );

                    mapCtx.lineTo(
                        px + size * 0.88,
                        py + size * 0.48
                    );

                    mapCtx.closePath();
                    mapCtx.fill();

                    mapCtx.fillStyle = "#f4d5a1";

                    mapCtx.fillRect(
                        px + size * 0.27,
                        py + size * 0.47,
                        size * 0.46,
                        size * 0.35
                    );
                }

                // 网格线
                mapCtx.strokeStyle =
                    "rgba(255,255,255,0.5)";

                mapCtx.lineWidth = 1;

                mapCtx.strokeRect(
                    px,
                    py,
                    size,
                    size
                );
            }
        }
    }

    // ==========================================
    // 11. 工具系统
    // ==========================================

    const toolButtons =
        document.querySelectorAll(".tool-btn");

    function selectTool(tool) {

        currentTool = tool;

        toolButtons.forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.tool === tool
            );
        });

        const names = {
            grass: "草地",
            path: "土路",
            water: "水域",
            stone: "石地",
            tree: "树木",
            house: "房屋",
            erase: "擦除"
        };

        showToast("当前工具：" + names[tool]);
    }

    toolButtons.forEach(button => {

        button.addEventListener("click", () => {

            selectTool(button.dataset.tool);
        });
    });

    // 点击格子后执行工具
    function applyTool(x, z) {

        const cell = world[x][z];

        switch (currentTool) {

            case "grass":

                setCell(x, z, {
                    terrain: "grass"
                });

                break;

            case "path":

                setCell(x, z, {
                    terrain: "path"
                });

                break;

            case "water":

                setCell(x, z, {
                    terrain: "water"
                });

                break;

            case "stone":

                setCell(x, z, {
                    terrain: "stone"
                });

                break;

            case "tree":

                if (cell.terrain === "water") {

                    showToast("💧 水面上不能种树！");
                    return;
                }

                setCell(x, z, {
                    kind: "tree"
                });

                break;

            case "house":

                if (cell.terrain === "water") {

                    showToast("💧 水面上不能建房子！");
                    return;
                }

                setCell(x, z, {
                    kind: "house"
                });

                break;

            case "erase":

                setCell(x, z, {
                    terrain: "grass",
                    kind: null
                });

                break;
        }
    }

    // ==========================================
    // 12. 鼠标与 Raycaster 交互
    // ==========================================

    const raycaster = new THREE.Raycaster();

    const mouse = new THREE.Vector2();

    // 格子悬停高亮
    const highlight = new THREE.Mesh(
        new THREE.PlaneGeometry(0.92, 0.92),
        new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.35,
            side: THREE.DoubleSide,
            depthWrite: false
        })
    );

    highlight.rotation.x = -Math.PI / 2;
    highlight.position.y = 0.012;
    highlight.visible = false;

    scene.add(highlight);

    function getCellAtPointer(event) {

        const rect =
            renderer.domElement.getBoundingClientRect();

        mouse.x =
            ((event.clientX - rect.left) / rect.width) * 2 - 1;

        mouse.y =
            -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);

        const hits = raycaster.intersectObjects(
            flatTileMeshes,
            false
        );

        if (!hits.length) {
            return null;
        }

        return hits[0].object.userData;
    }

    function updateHover(event) {

        const cell = getCellAtPointer(event);

        if (!cell) {

            highlight.visible = false;
            return;
        }

        highlight.position.set(
            cell.x - 3.5,
            0.012,
            cell.z - 3.5
        );

        highlight.visible = true;
    }

    // ==========================================
    // 13. 相机拖拽旋转与缩放
    // ==========================================

    let pointerDown = false;
    let pointerMoved = false;

    let activePointerId = null;

    let startX = 0;
    let startY = 0;

    let lastX = 0;
    let lastY = 0;

    const canvas = renderer.domElement;

    canvas.addEventListener("contextmenu", event => {
        event.preventDefault();
    });

    canvas.addEventListener("pointerdown", event => {

        if (event.button !== 0) return;

        pointerDown = true;
        pointerMoved = false;

        activePointerId = event.pointerId;

        startX = event.clientX;
        startY = event.clientY;

        lastX = event.clientX;
        lastY = event.clientY;

        try {
            canvas.setPointerCapture(event.pointerId);
        } catch (error) {
            // 忽略不支持指针捕获的情况
        }
    });

    canvas.addEventListener("pointermove", event => {

        if (
            pointerDown &&
            event.pointerId === activePointerId
        ) {

            const totalDistance = Math.hypot(
                event.clientX - startX,
                event.clientY - startY
            );

            if (totalDistance > 4) {
                pointerMoved = true;
            }

            if (pointerMoved) {

                const dx = event.clientX - lastX;
                const dy = event.clientY - lastY;

                cameraTheta -= dx * 0.008;
                cameraPhi -= dy * 0.008;

                cameraPhi = Math.max(
                    0.35,
                    Math.min(1.35, cameraPhi)
                );

                updateCamera();
            }

            lastX = event.clientX;
            lastY = event.clientY;

            return;
        }

        updateHover(event);
    });

    canvas.addEventListener("pointerup", event => {

        if (
            !pointerDown ||
            event.pointerId !== activePointerId
        ) {
            return;
        }

        // 没有拖动，才执行放置
        if (!pointerMoved) {

            const cell = getCellAtPointer(event);

            if (cell) {
                applyTool(cell.x, cell.z);
            }
        }

        pointerDown = false;
        activePointerId = null;
    });

    canvas.addEventListener("pointercancel", () => {

        pointerDown = false;
        activePointerId = null;
        highlight.visible = false;
    });

    canvas.addEventListener("pointerleave", () => {

        if (!pointerDown) {
            highlight.visible = false;
        }
    });

    // 滚轮缩放
    canvas.addEventListener("wheel", event => {

        event.preventDefault();

        cameraRadius += event.deltaY * 0.01;

        cameraRadius = Math.max(
            9,
            Math.min(19, cameraRadius)
        );

        updateCamera();

    }, { passive: false });

    // ==========================================
    // 14. 世界生成系统
    // ==========================================

    function clearWorld(showMessage = false) {

        for (let x = 0; x < SIZE; x++) {

            for (let z = 0; z < SIZE; z++) {

                setCell(x, z, {
                    terrain: "grass",
                    kind: null
                });
            }
        }

        if (showMessage) {
            showToast("🌱 世界已经恢复为草地！");
        }
    }

    function shuffle(array) {

        const result = [...array];

        for (let i = result.length - 1; i > 0; i--) {

            const j = Math.floor(
                Math.random() * (i + 1)
            );

            [result[i], result[j]] =
                [result[j], result[i]];
        }

        return result;
    }

    // 程序化生成村庄
    function generateVillage() {

        clearWorld();

        // 1. 主道路
        for (let z = 0; z < SIZE; z++) {

            setCell(3, z, {
                terrain: "path",
                kind: null
            });
        }

        // 2. 分支道路
        [
            [2, 1],
            [2, 5],
            [4, 5]
        ].forEach(([x, z]) => {

            setCell(x, z, {
                terrain: "path",
                kind: null
            });
        });

        // 3. 池塘
        const pondX = Math.random() < 0.5 ? 4 : 5;
        const pondZ = Math.random() < 0.5 ? 1 : 2;

        for (let x = pondX; x < pondX + 2; x++) {

            for (let z = pondZ; z < pondZ + 2; z++) {

                setCell(x, z, {
                    terrain: "water",
                    kind: null
                });
            }
        }

        // 4. 石头区域
        [
            [6, 6],
            [7, 6],
            [7, 7]
        ].forEach(([x, z]) => {

            setCell(x, z, {
                terrain: "stone"
            });
        });

        // 5. 房屋
        [
            [1, 1],
            [5, 5],
            [1, 5]
        ].forEach(([x, z]) => {

            setCell(x, z, {
                kind: "house"
            });
        });

        // 6. 树木
        const candidates = shuffle([

            [0, 0],
            [0, 3],
            [2, 0],
            [4, 0],
            [7, 3],
            [7, 4],
            [4, 7],
            [0, 7],
            [6, 4],
            [2, 7],
            [0, 4],
            [6, 0]

        ]);

        let planted = 0;

        for (const [x, z] of candidates) {

            const cell = world[x][z];

            if (
                cell.terrain === "grass" &&
                cell.kind === null
            ) {

                setCell(x, z, {
                    kind: "tree"
                });

                planted++;

                if (planted >= 6) break;
            }
        }

        renderWorld();

        saveCurrent();

        showToast("🏡 新的迷你村庄生成成功！");
    }

    // 森林世界
    function generateForest() {

        clearWorld();

        // 森林中的石地
        [
            [6, 6],
            [6, 7],
            [7, 6]
        ].forEach(([x, z]) => {

            setCell(x, z, {
                terrain: "stone"
            });
        });

        // 林间小路
        for (let z = 1; z <= 6; z++) {

            setCell(3, z, {
                terrain: "path"
            });
        }

        // 树木
        const positions = shuffle([

            [0, 0], [1, 0], [2, 0],
            [5, 0], [6, 0], [7, 0],
            [0, 2], [1, 3], [2, 4],
            [5, 4], [6, 5], [7, 4],
            [0, 6], [1, 7], [5, 7]

        ]);

        let count = 0;

        for (const [x, z] of positions) {

            if (
                world[x][z].terrain === "grass" &&
                world[x][z].kind === null
            ) {

                setCell(x, z, {
                    kind: "tree"
                });

                count++;

                if (count >= 12) break;
            }
        }

        renderWorld();
        saveCurrent();

        showToast("🌲 森林世界已经生成！");
    }

    // 湖畔世界
    function generateLake() {

        clearWorld();

        // 大湖
        for (let x = 4; x <= 6; x++) {

            for (let z = 1; z <= 3; z++) {

                setCell(x, z, {
                    terrain: "water"
                });
            }
        }

        // 小路
        for (let x = 1; x <= 3; x++) {

            setCell(x, 5, {
                terrain: "path"
            });
        }

        for (let z = 4; z <= 6; z++) {

            setCell(3, z, {
                terrain: "path"
            });
        }

        setCell(2, 4, {
            terrain: "path"
        });

        // 湖边房屋
        setCell(1, 4, {
            kind: "house"
        });

        setCell(5, 5, {
            kind: "house"
        });

        // 湖边树木
        [
            [0, 0],
            [0, 4],
            [2, 0],
            [7, 4],
            [7, 7],
            [4, 6],
            [2, 7]
        ].forEach(([x, z]) => {

            if (world[x][z].terrain !== "water") {

                setCell(x, z, {
                    kind: "tree"
                });
            }
        });

        // 岸边石地
        [
            [6, 6],
            [6, 7],
            [7, 6]
        ].forEach(([x, z]) => {

            setCell(x, z, {
                terrain: "stone"
            });
        });

        renderWorld();
        saveCurrent();

        showToast("🏝️ 湖畔世界已经生成！");
    }

    // ==========================================
    // 15. 三个世界的持久化存档
    // ==========================================

    // 检查 localStorage 是否可用
    try {

        localStorage.setItem(
            "__mini_world_test__",
            "1"
        );

        localStorage.removeItem(
            "__mini_world_test__"
        );

    } catch (error) {

        storageAvailable = false;
    }

    function loadSavedWorld(slot) {

        if (storageAvailable) {

            try {

                const raw = localStorage.getItem(
                    STORAGE_PREFIX + slot
                );

                if (raw) {

                    const parsed = normalizeWorld(
                        JSON.parse(raw)
                    );

                    if (parsed) {

                        worldCache[slot] =
                            cloneWorld(parsed);

                        return parsed;
                    }
                }

            } catch (error) {

                console.warn("存档读取失败：", error);
            }
        }

        return worldCache[slot]
            ? cloneWorld(worldCache[slot])
            : null;
    }

    function saveCurrent() {

        if (saveTimer !== null) {

            clearTimeout(saveTimer);
            saveTimer = null;
        }

        worldCache[activeSlot] = cloneWorld(world);

        if (!storageAvailable) {
            return;
        }

        try {

            localStorage.setItem(
                STORAGE_PREFIX + activeSlot,
                JSON.stringify(world)
            );

        } catch (error) {

            if (!storageWarningShown) {

                storageWarningShown = true;

                showToast(
                    "⚠️ 浏览器存储失败，请检查存储空间"
                );
            }

            console.error("存档保存失败：", error);
        }
    }

    function scheduleSave() {

        if (saveTimer !== null) {
            clearTimeout(saveTimer);
        }

        saveTimer = setTimeout(
            saveCurrent,
            180
        );
    }

    // ==========================================
    // 16. 切换世界
    // ==========================================

    function switchWorld(slot) {

        slot = Number(slot);

        if (
            slot < 1 ||
            slot > 3 ||
            slot === activeSlot
        ) {
            return;
        }

        // 先保存当前世界
        saveCurrent();

        activeSlot = slot;

        const saved = loadSavedWorld(slot);

        if (saved) {

            world = saved;

        } else {

            world = createEmptyWorld();

            renderWorld();

            if (slot === 1) {

                generateVillage();

            } else if (slot === 2) {

                generateForest();

            } else {

                generateLake();
            }
        }

        renderWorld();

        updateWorldUI();

        saveCurrent();

        showToast(
            "已进入 " + WORLD_NAMES[slot]
        );
    }

    function updateWorldUI() {

        worldSelect.value = String(activeSlot);

        document.getElementById(
            "currentWorld"
        ).textContent = "世界 0" + activeSlot;
    }

    worldSelect.addEventListener("change", event => {

        switchWorld(event.target.value);
    });

    // ==========================================
    // 17. 重置和清空按钮
    // ==========================================

    resetBtn.addEventListener("click", () => {

        const confirmed = confirm(
            "确定要重新生成当前世界的迷你村庄吗？"
        );

        if (!confirmed) return;

        generateVillage();
    });

    clearBtn.addEventListener("click", () => {

        const confirmed = confirm(
            "确定清空当前世界吗？所有房屋和树木都会被移除。"
        );

        if (!confirmed) return;

        clearWorld(true);

        saveCurrent();
    });

    // ==========================================
    // 18. 提示和操作反馈
    // ==========================================

    function showToast(message) {

        toast.textContent = message;

        toast.classList.add("show");

        if (toastTimer !== null) {
            clearTimeout(toastTimer);
        }

        toastTimer = setTimeout(() => {

            toast.classList.remove("show");

        }, 1800);
    }

    function showWelcomeHint() {

        const hint = document.getElementById(
            "welcomeHint"
        );

        let seen = null;

        try {

            seen = localStorage.getItem(HINT_KEY);

            if (seen !== "1") {
                localStorage.setItem(HINT_KEY, "1");
            }

        } catch (error) {

            seen = null;
        }

        if (seen === "1") {

            hint.style.display = "none";
            return;
        }

        setTimeout(() => {

            hint.classList.add("fade-out");

        }, 4500);
    }

    // ==========================================
    // 19. 窗口自适应
    // ==========================================

    function resizeRenderer() {

        const width = container.clientWidth;
        const height = container.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;

        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
    }

    window.addEventListener(
        "resize",
        resizeRenderer
    );

    // ==========================================
    // 20. 页面关闭时保存
    // ==========================================

    window.addEventListener("pagehide", () => {

        saveCurrent();
    });

    document.addEventListener(
        "visibilitychange",
        () => {

            if (document.hidden) {
                saveCurrent();
            }
        }
    );

    // ==========================================
    // 21. 启动和初始化三个世界
    // ==========================================

    function initializeWorlds() {

        // 加载世界 01
        const firstWorld = loadSavedWorld(1);

        if (firstWorld) {

            world = firstWorld;

        } else {

            world = createEmptyWorld();
        }

        renderWorld();

        if (!firstWorld) {

            generateVillage();

            saveCurrent();
        }

        // 初始化世界 02
        if (!loadSavedWorld(2)) {

            activeSlot = 2;

            world = createEmptyWorld();

            renderWorld();

            generateForest();

            saveCurrent();
        }

        // 初始化世界 03
        if (!loadSavedWorld(3)) {

            activeSlot = 3;

            world = createEmptyWorld();

            renderWorld();

            generateLake();

            saveCurrent();
        }

        // 最终返回世界 01
        activeSlot = 1;

        world = loadSavedWorld(1) ||
            createEmptyWorld();

        renderWorld();

        updateWorldUI();
    }

    // ==========================================
    // 22. 主循环
    // ==========================================

    function animate() {

        requestAnimationFrame(animate);

        renderer.render(scene, camera);
    }

    // ==========================================
    // 23. 正式启动
    // ==========================================

    initializeWorlds();

    showWelcomeHint();

    selectTool("grass");

    animate();

    if (!storageAvailable) {

        showToast(
            "⚠️ 本次使用内存存档，关闭页面后可能丢失"
        );
    }

    console.log(
        "🌍 Mini World Editor 启动成功！"
    );

})();