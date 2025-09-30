// app/(tabs)/index.jsx
import { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Platform,
  Alert,
  Pressable,
  Easing,
} from "react-native";
import { useRouter } from "expo-router";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebaseConfig";
import { SafeAreaView } from "react-native-safe-area-context";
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

const Home = () => {
  const [user, setUser] = useState(null);
  const router = useRouter();

  // ✅ Shared background animation
  const { animatedValue } = useBackgroundAnimation();

  const [bgColors] = useState([
    ["#0f2027", "#203a43", "#2c5364"], // teal → navy
    ["#232526", "#414345"], // charcoal → gray
  ]);

  // Local animations (title + buttons)
  const buttonAnims = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];
  const titleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => setUser(currentUser));
    return () => unsub();
  }, []);

  useEffect(() => {
    buttonAnims.forEach((anim, idx) => {
      Animated.loop(
        Animated.timing(anim, {
          toValue: 1,
          duration: 3000 + idx * 1200,
          easing: Easing.linear, // ✅ FIXED
          useNativeDriver: false,
        })
      ).start();
    });
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.timing(titleAnim, {
        toValue: 1,
        duration: 6000,
        easing: Easing.linear, // ✅ FIXED
        useNativeDriver: false,
      })
    ).start();
  }, []);

  // Shared background fade
  const opacity1 = animatedValue;
  const opacity2 = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  const getRGBColor = (anim) =>
    anim.interpolate({
      inputRange: [0, 0.33, 0.66, 1],
      outputRange: [
        "rgb(255,0,0)",
        "rgb(0,255,0)",
        "rgb(0,0,255)",
        "rgb(255,0,0)",
      ],
    });

  const titleColor = titleAnim.interpolate({
    inputRange: [0, 0.33, 0.66, 1],
    outputRange: ["#ff6f61", "#6aff61", "#61aaff", "#ff6f61"],
  });

  const handleProtectedRoute = (target) => {
    if (!user) {
      Platform.OS === "web"
        ? window.alert("Please sign in to your account first.")
        : Alert.alert("Authentication Required", "Please sign in to your account first.");
      router.push("/auth/auth");
      return;
    }
    router.push(target);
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
          <Animated.Text style={[styles.title, { color: titleColor }]}>
            KJA APP
          </Animated.Text>

          <Animated.View
            style={[styles.animatedButton, { backgroundColor: getRGBColor(buttonAnims[0]) }]}
          >
            <Pressable onPress={() => handleProtectedRoute("/goals")}>
              <Text style={styles.buttonText}>View Your Goals</Text>
            </Pressable>
          </Animated.View>

          <Animated.View
            style={[styles.animatedButton, { backgroundColor: getRGBColor(buttonAnims[1]) }]}
          >
            <Pressable onPress={() => handleProtectedRoute("/goals/create")}>
              <Text style={styles.buttonText}>Add a New Goal</Text>
            </Pressable>
          </Animated.View>

          {user ? (
            <Animated.View
              style={[styles.animatedButton, { backgroundColor: getRGBColor(buttonAnims[2]) }]}
            >
              <Pressable onPress={() => router.push("/signout/signout.modal")}>
                <Text style={styles.buttonText}>Sign Out</Text>
              </Pressable>
            </Animated.View>
          ) : (
            <Animated.View
              style={[styles.animatedButton, { backgroundColor: getRGBColor(buttonAnims[2]) }]}
            >
              <Pressable onPress={() => router.push("/auth/auth")}>
                <Text style={styles.buttonText}>Sign In / Sign Up</Text>
              </Pressable>
            </Animated.View>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
};

export default Home;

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
    marginBottom: 20,
    fontSize: 30,
    fontWeight: "900",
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
