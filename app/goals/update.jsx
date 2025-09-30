// app/goals/update.jsx
import { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
  Platform,
  ActivityIndicator,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useGoals } from "../../hooks/useGoals";
import { LinearGradient } from "expo-linear-gradient";
import { useBackgroundAnimation } from "../../contexts/BackgroundAnimationContext";

let LottieView;
if (Platform.OS !== "web") {
  LottieView = require("lottie-react-native").default;
}

// 🎆 Web-only particles (Canvas)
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

const UpdateGoal = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { goals, updateGoal } = useGoals();

  const goalToEdit = goals.find((g) => g.id === id);

  const [goal, setGoal] = useState("");
  const [progress, setProgress] = useState("0");

  // ✅ Shared background animation
  const { animatedValue } = useBackgroundAnimation();
  const opacity1 = animatedValue;
  const opacity2 = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  useEffect(() => {
    if (goalToEdit) {
      setGoal(goalToEdit.goal || "");
      setProgress(goalToEdit.progress?.toString() || "0");
    } else {
      if (Platform.OS === "web") {
        alert("Goal not found");
      } else {
        Alert.alert("Error", "Goal not found");
      }
      router.back();
    }
  }, [goalToEdit]);

  const handleUpdate = () => {
    if (!goal.trim()) {
      if (Platform.OS === "web") {
        alert("Please enter a goal");
      } else {
        Alert.alert("Validation", "Please enter a goal");
      }
      return;
    }

    updateGoal(id, {
      goal,
      progress: Number(progress) || 0,
    });

    router.back();
  };

  if (!goalToEdit) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#fff" />
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.gradient}>
      {/* Background gradients */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: opacity1 }]}>
        <LinearGradient
          colors={["#0f2027", "#203a43", "#2c5364"]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: opacity2 }]}>
        <LinearGradient
          colors={["#232526", "#414345"]}
          style={StyleSheet.absoluteFill}
        />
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
          <Text style={styles.title}>Update Goal</Text>

          <TextInput
            style={styles.input}
            placeholder="Goal title"
            placeholderTextColor="#ddd"
            value={goal}
            onChangeText={setGoal}
          />

          <TextInput
            style={styles.input}
            placeholder="Progress"
            placeholderTextColor="#ddd"
            value={progress}
            keyboardType="numeric"
            onChangeText={setProgress}
          />

          <Pressable style={styles.button} onPress={handleUpdate}>
            <Text style={styles.buttonText}>Update Goal</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default UpdateGoal;

const styles = StyleSheet.create({
  gradient: { flex: 1, backgroundColor: "#000" },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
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
  button: {
    backgroundColor: "#3498db",
    paddingVertical: 14,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
});
