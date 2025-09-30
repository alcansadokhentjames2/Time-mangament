// app/signout/signout.modal.jsx
import { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import useSignout from "../signout/useSignout";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useBackgroundAnimation } from "../../contexts/BackgroundAnimationContext";

let LottieView;
if (Platform.OS !== "web") {
  LottieView = require("lottie-react-native").default;
}

// 🎆 Web-only particles (same as index.jsx)
const ParticleCanvas = () => {
  const canvasRef = useRef(null);
  const particles = useRef([]);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    particles.current = Array.from({ length: 80 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      dx: (Math.random() - 0.5) * 2,
      dy: (Math.random() - 0.5) * 2,
      size: Math.random() * 3 + 1,
    }));

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      particles.current.forEach((p) => {
        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0 || p.x > width) p.dx *= -1;
        if (p.y < 0 || p.y > height) p.dy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.fill();
      });
      requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: -1,
      }}
    />
  );
};

const SignoutModal = () => {
  const handleSignout = useSignout();
  const router = useRouter();
  const { animatedValue } = useBackgroundAnimation();

  const [bgColors] = useState([
    ["#0f2027", "#203a43", "#2c5364"],
    ["#232526", "#414345"],
  ]);

  const opacity1 = animatedValue;
  const opacity2 = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  const animatedBluePurple = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["#3498db", "#9b59b6"],
  });

  const animatedRedOrange = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["#e74c3c", "#e67e22"],
  });

  return (
    <View style={styles.overlay}>
      {/* Background gradients */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: opacity1 }]}>
        <LinearGradient colors={bgColors[0]} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: opacity2 }]}>
        <LinearGradient colors={bgColors[1]} style={StyleSheet.absoluteFill} />
      </Animated.View>

      {/* ✨ Particles (web) / Lottie (native) */}
      {Platform.OS === "web" ? (
        <ParticleCanvas />
      ) : (
        LottieView && (
          <LottieView
            source={require("../../assets/particles.json")}
            autoPlay
            loop
            style={StyleSheet.absoluteFill}
          />
        )
      )}

      {/* Modal content */}
      <SafeAreaView style={styles.centered}>
        <View style={styles.card}>
          <Text style={styles.title}>Are you sure you want to sign out?</Text>

          <Animated.View
            style={[styles.animatedButton, { backgroundColor: animatedBluePurple }]}
          >
            <Pressable
              style={{ width: "100%", alignItems: "center" }}
              onPress={() => router.back()}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </Pressable>
          </Animated.View>

          <Animated.View
            style={[styles.animatedButton, { backgroundColor: animatedRedOrange }]}
          >
            <Pressable
              style={{ width: "100%", alignItems: "center" }}
              onPress={handleSignout}
            >
              <Text style={styles.buttonText}>Sign Out</Text>
            </Pressable>
          </Animated.View>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default SignoutModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  centered: {
    width: "100%",
    maxWidth: 400,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  card: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 20,
    padding: 30,
    alignItems: "center",
  },
  title: {
    marginBottom: 20,
    fontSize: 24,
    fontWeight: "900",
    color: "#fff",
    textAlign: "center",
  },
  animatedButton: {
    borderRadius: 10,
    marginVertical: 10,
    width: "100%",
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonText: { color: "white", fontSize: 16, fontWeight: "600" },
});
