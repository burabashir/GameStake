
import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, ContactShadows, Environment } from "@react-three/drei";

function ControllerModel() {
    const controller = useRef();

    useFrame((state) => {
        if (!controller.current) return;

        controller.current.rotation.y =
            Math.sin(state.clock.elapsedTime * 0.45) * 0.35;

        controller.current.rotation.x =
            Math.sin(state.clock.elapsedTime * 0.3) * 0.08;
    });

    return (
        <Float
            speed={1.5}
            rotationIntensity={0.12}
            floatIntensity={0.35}
        >
            <group ref={controller} rotation={[0.15, -0.35, 0]}>
                {/* Main controller body */}
                <mesh castShadow receiveShadow>
                    <boxGeometry args={[2.7, 0.55, 1.15, 8, 4, 4]} />
                    <meshStandardMaterial
                        color="#171d19"
                        metalness={0.8}
                        roughness={0.25}
                    />
                </mesh>

                {/* Left handle */}
                <mesh position={[-0.95, -0.28, 0.05]} rotation={[0, 0, 0.25]}>
                    <sphereGeometry args={[0.48, 32, 32]} />
                    <meshStandardMaterial
                        color="#101511"
                        metalness={0.65}
                        roughness={0.3}
                    />
                </mesh>

                {/* Right handle */}
                <mesh position={[0.95, -0.28, 0.05]} rotation={[0, 0, -0.25]}>
                    <sphereGeometry args={[0.48, 32, 32]} />
                    <meshStandardMaterial
                        color="#101511"
                        metalness={0.65}
                        roughness={0.3}
                    />
                </mesh>

                {/* Left analog stick */}
                <mesh position={[-0.75, 0.32, -0.05]}>
                    <cylinderGeometry args={[0.17, 0.17, 0.12, 32]} />
                    <meshStandardMaterial color="#a3ff4f" metalness={0.5} roughness={0.25} />
                </mesh>

                {/* Right analog stick */}
                <mesh position={[0.45, 0.32, 0.05]}>
                    <cylinderGeometry args={[0.17, 0.17, 0.12, 32]} />
                    <meshStandardMaterial color="#a3ff4f" metalness={0.5} roughness={0.25} />
                </mesh>

                {/* D-pad */}
                <mesh position={[-1.05, 0.31, -0.1]}>
                    <boxGeometry args={[0.18, 0.12, 0.55]} />
                    <meshStandardMaterial color="#a3ff4f" />
                </mesh>
                <mesh position={[-1.05, 0.31, -0.1]}>
                    <boxGeometry args={[0.55, 0.12, 0.18]} />
                    <meshStandardMaterial color="#a3ff4f" />
                </mesh>

                {/* Action buttons */}
                {[
                    [0.95, 0.31, -0.28],
                    [1.15, 0.31, -0.08],
                    [0.75, 0.31, -0.08],
                    [0.95, 0.31, 0.12],
                ].map((position, index) => (
                    <mesh key={index} position={position}>
                        <cylinderGeometry args={[0.095, 0.095, 0.12, 24]} />
                        <meshStandardMaterial
                            color={index === 0 ? "#a3ff4f" : "#64745d"}
                            metalness={0.6}
                            roughness={0.25}
                        />
                    </mesh>
                ))}

                {/* Center button */}
                <mesh position={[0, 0.31, -0.12]}>
                    <cylinderGeometry args={[0.12, 0.12, 0.1, 32]} />
                    <meshStandardMaterial
                        color="#a3ff4f"
                        emissive="#5cff00"
                        emissiveIntensity={1.5}
                    />
                </mesh>
            </group>
        </Float>
    );
}

export default function Controller3D() {
    return (
        <div className="controller-3d">
            <Canvas
                camera={{ position: [0, 1.5, 5], fov: 42 }}
                dpr={[1, 1.5]}
                gl={{ alpha: true, antialias: true }}
            >
                <ambientLight intensity={1.5} />
                <directionalLight position={[3, 5, 4]} intensity={2.5} />
                <pointLight position={[-3, 2, 2]} color="#a3ff4f" intensity={35} />
                <pointLight position={[3, -1, -2]} color="#36ff70" intensity={20} />

                <ControllerModel />

                <ContactShadows
                    position={[0, -1.25, 0]}
                    opacity={0.35}
                    scale={5}
                    blur={2.5}
                />

                <Environment preset="city" />
            </Canvas>
        </div>
    );
}
