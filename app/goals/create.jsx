// app/goals/create.jsx
import { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Keyboard,
  Animated,
  Easing,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGoals } from "../../hooks/useGoals";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useBackgroundAnimation } from "../../contexts/BackgroundAnimationContext";

let LottieView;
if (Platform.OS !== "web") {
  LottieView = require("lottie-react-native").default;
}

// 🎆 Web-only particles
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

const Create = () => {
  const [goal, setGoal] = useState("");
  const { createGoal } = useGoals();
  const router = useRouter();

  // ✅ Shared background animation
  const { animatedValue } = useBackgroundAnimation();
  const opacity1 = animatedValue;
  const opacity2 = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  // ✅ Background gradients
  const bgColors = [
    ["#0f2027", "#203a43", "#2c5364"],
    ["#232526", "#414345"],
  ];

  // ✅ Animated button like index.jsx
  const animatedValueLocal = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValueLocal, {
          toValue: 1,
          duration: 4000,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
        Animated.timing(animatedValueLocal, {
          toValue: 0,
          duration: 4000,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, [animatedValueLocal]);

  const animatedButtonColor = animatedValueLocal.interpolate({
    inputRange: [0, 1],
    outputRange: ["#21cc8d", "#3498db"], // green → blue cycle
  });

  const handleSubmit = async () => {
    if (!goal.trim()) return;
    await createGoal({ goal, progress: 0 });
    setGoal("");
    Keyboard.dismiss();
    router.push("/goals");
  };

  return (
    <View style={styles.gradient}>
      {/* Background gradients */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: opacity1 }]}>
        <LinearGradient colors={bgColors[0]} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: opacity2 }]}>
        <LinearGradient colors={bgColors[1]} style={StyleSheet.absoluteFill} />
      </Animated.View>

      {/* Particles */}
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

      {/* Content */}
      <SafeAreaView style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Create a New Goal</Text>
          <TextInput
            style={styles.input}
            placeholder="What do you want to do?"
            placeholderTextColor="#ddd"
            value={goal}
            onChangeText={setGoal}
          />

          <Animated.View style={[styles.animatedButton, { backgroundColor: animatedButtonColor }]}>
            <Pressable onPress={handleSubmit} style={styles.buttonInner}>
              <Text style={styles.buttonText}>Add New Goal</Text>
            </Pressable>
          </Animated.View>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default Create;

const styles = StyleSheet.create({
  gradient: { flex: 1, backgroundColor: "#000" },
  container: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 16 },
  card: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    padding: 30,
    alignItems: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    color: "#fff",
  },
  animatedButton: {
    borderRadius: 8,
    overflow: "hidden",
    width: "100%",
  },
  buttonInner: {
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
});
