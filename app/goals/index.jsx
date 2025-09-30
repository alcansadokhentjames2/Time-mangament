// app/goals/index.jsx
import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Platform,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGoals } from "../../hooks/useGoals";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, Link } from "expo-router";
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

const Goals = () => {
  const { goals, fetchGoals, deleteGoal } = useGoals();
  const router = useRouter();

  // ✅ Fetch goals on mount
  useEffect(() => {
    fetchGoals();
  }, []);

  // ✅ Shared background animation
  const { animatedValue } = useBackgroundAnimation();

  // ✅ Background gradients (constant array, no need for useState)
  const bgColors = [
    ["#0f2027", "#203a43", "#2c5364"], // teal → navy
    ["#232526", "#414345"], // charcoal → gray
  ];

  // Gradient fade
  const opacity1 = animatedValue;
  const opacity2 = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  // ✅ Local animations (edit & delete buttons)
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

  const animatedEditColor = animatedValueLocal.interpolate({
    inputRange: [0, 1],
    outputRange: ["#3498db", "#9b59b6"],
  });

  const animatedDeleteColor = animatedValueLocal.interpolate({
    inputRange: [0, 1],
    outputRange: ["#e74c3c", "#e67e22"],
  });

  // Confirm delete
  const confirmDelete = (id) => {
    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to delete this goal?")) {
        deleteGoal(id);
      }
    } else {
      Alert.alert("Delete Goal", "Are you sure you want to delete this goal?", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", onPress: () => deleteGoal(id), style: "destructive" },
      ]);
    }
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
        <Text style={styles.title}>Your Goals</Text>

        {goals.length === 0 ? (
          <Text style={styles.emptyText}>No goals yet. Add some!</Text>
        ) : (
          goals.map((item) => (
            <View key={item.id} style={styles.goalItem}>
              <View style={styles.goalTextWrapper}>
                <Text style={styles.goalText}>{item.goal || "Untitled Goal"}</Text>
                <Text style={styles.progressText}>
                  Progress: {item.progress ?? 0}
                </Text>
              </View>

              <View style={styles.actions}>
                <Animated.View
                  style={[styles.animatedButton, { backgroundColor: animatedEditColor }]}
                >
                  <Link href={`/goals/update?id=${item.id}`} style={styles.buttonText}>
                    <Ionicons name="pencil-outline" size={18} color="white" />
                  </Link>
                </Animated.View>

                <Animated.View
                  style={[styles.animatedButton, { backgroundColor: animatedDeleteColor }]}
                >
                  <Text
                    style={styles.buttonText}
                    onPress={() => confirmDelete(item.id)}
                  >
                    <Ionicons name="trash-outline" size={18} color="white" />
                  </Text>
                </Animated.View>
              </View>
            </View>
          ))
        )}
      </SafeAreaView>
    </View>
  );
};

export default Goals;

const styles = StyleSheet.create({
  gradient: { flex: 1, backgroundColor: "#000" },
  container: { flex: 1, paddingTop: 30, paddingHorizontal: 20 },
  title: {
    fontSize: 24,
    textAlign: "center",
    marginBottom: 20,
    fontWeight: "600",
    color: "#fff",
  },
  goalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginBottom: 10,
  },
  goalTextWrapper: { flex: 1, marginRight: 10 },
  goalText: { fontSize: 18, fontWeight: "500", color: "#fff" },
  progressText: { fontSize: 16, color: "#ccc", marginTop: 4 },
  actions: { flexDirection: "row", gap: 10 },
  animatedButton: {
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: "white", fontWeight: "600", textAlign: "center" },
  emptyText: { textAlign: "center", marginTop: 50, fontSize: 16, color: "#ccc" },
});
