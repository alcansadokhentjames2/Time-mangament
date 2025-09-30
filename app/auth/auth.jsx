// app/auth/auth.jsx
import { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
  Platform,
  Animated,
  ScrollView,
  KeyboardAvoidingView,
  Easing,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../firebaseConfig";
import { doc, setDoc } from "firebase/firestore";
import { LinearGradient } from "expo-linear-gradient";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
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

// Web date input
const DateInputWeb = ({ value, onChange }) => (
  <div style={{ marginBottom: 15 }}>
    <DatePicker
      selected={value}
      onChange={onChange}
      maxDate={new Date()}
      showMonthDropdown
      showYearDropdown
      dropdownMode="select"
      dateFormat="MMMM d, yyyy"
      className="custom-date-input"
      calendarClassName="custom-calendar"
    />
    <style jsx global>{`
      .custom-date-input {
        padding: 12px;
        border-radius: 8px;
        border: 1px solid #ddd;
        font-size: 16px;
        width: 100%;
        background-color: #f9f9f9;
      }
      .custom-calendar {
        font-family: sans-serif;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
        border: 1px solid #ddd;
      }
      .react-datepicker__header {
        background-color: #2ecc71;
        color: white;
        border-bottom: none;
        padding-top: 10px;
      }
      .react-datepicker__day--selected,
      .react-datepicker__day--keyboard-selected {
        background-color: #27ae60 !important;
        color: white !important;
        border-radius: 50%;
      }
      .react-datepicker__day:hover {
        background-color: #a3e4b3 !important;
        border-radius: 50%;
      }
    `}</style>
  </div>
);

const AuthScreen = () => {
  const router = useRouter();
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthdate, setBirthdate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  // ✅ Shared background animation
  const { animatedValue } = useBackgroundAnimation();

  // Local animations (title + button cycle)
  const titleAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(titleAnim, {
        toValue: 1,
        duration: 6000,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    ).start();

    Animated.loop(
      Animated.timing(buttonAnim, {
        toValue: 1,
        duration: 4000,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    ).start();
  }, []);

  const opacity1 = animatedValue;
  const opacity2 = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  const titleColor = titleAnim.interpolate({
    inputRange: [0, 0.33, 0.66, 1],
    outputRange: ["#ff6f61", "#6aff61", "#61aaff", "#ff6f61"],
  });

  const buttonColor = buttonAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ["#2ecc71", "#3498db", "#9b59b6"],
  });

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setFirstName("");
    setMiddleName("");
    setLastName("");
    setBirthdate(new Date());
  };

  const handleAuth = async () => {
    if (!email.trim() || !password.trim()) {
      return Platform.OS === "web"
        ? alert("Please enter email and password")
        : Alert.alert("Validation", "Please enter email and password");
    }

    try {
      if (isSignup) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        await setDoc(doc(db, "users", user.uid), {
          firstName,
          middleName,
          lastName,
          birthdate: birthdate.toISOString(),
          email,
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      resetForm();
      router.replace("/"); // redirect to home
    } catch (error) {
      console.error(error.message);
      Platform.OS === "web"
        ? alert(error.message)
        : Alert.alert("Authentication Error", error.message);
    }
  };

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
      <SafeAreaView style={{ flex: 1, width: "100%" }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
              paddingHorizontal: 16,
            }}
          >
            <View style={styles.card}>
              <Animated.Text style={[styles.title, { color: titleColor }]}>
                {isSignup ? "Create an Account" : "Sign In"}
              </Animated.Text>

              <View style={styles.form}>
                {isSignup && (
                  <>
                    <TextInput
                      style={styles.input}
                      placeholder="First Name"
                      value={firstName}
                      onChangeText={setFirstName}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="Middle Name"
                      value={middleName}
                      onChangeText={setMiddleName}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="Last Name"
                      value={lastName}
                      onChangeText={setLastName}
                    />

                    {Platform.OS === "web" ? (
                      <DateInputWeb value={birthdate} onChange={setBirthdate} />
                    ) : (
                      <>
                        <Pressable
                          style={[styles.input, { justifyContent: "center" }]}
                          onPress={() => setShowDatePicker(true)}
                        >
                          <Text>Birthdate: {birthdate.toDateString()}</Text>
                        </Pressable>
                        <DateTimePickerModal
                          isVisible={showDatePicker}
                          mode="date"
                          date={birthdate}
                          onConfirm={(date) => {
                            setShowDatePicker(false);
                            setBirthdate(date);
                          }}
                          onCancel={() => setShowDatePicker(false)}
                          maximumDate={new Date()}
                        />
                      </>
                    )}
                  </>
                )}

                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
              </View>

              <Animated.View style={[styles.animatedButton, { backgroundColor: buttonColor }]}>
                <Pressable style={styles.pressable} onPress={handleAuth}>
                  <Text style={styles.buttonText}>{isSignup ? "Sign Up" : "Sign In"}</Text>
                </Pressable>
              </Animated.View>

              <Animated.View style={[styles.animatedButton, { backgroundColor: buttonColor }]}>
                <Pressable
                  style={styles.pressable}
                  onPress={() => {
                    setIsSignup(!isSignup);
                    resetForm();
                  }}
                >
                  <Text style={styles.buttonText}>
                    {isSignup
                      ? "Already have an account? Sign In"
                      : "Don't have an account? Sign Up"}
                  </Text>
                </Pressable>
              </Animated.View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

export default AuthScreen;

const styles = StyleSheet.create({
  gradient: { flex: 1, backgroundColor: "#000" },
  card: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    padding: 30,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  title: {
    marginBottom: 20,
    fontSize: 28,
    fontWeight: "900",
    textAlign: "center",
  },
  form: { width: "100%", marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  animatedButton: {
    borderRadius: 10,
    marginVertical: 10,
    width: "100%",
  },
  pressable: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  buttonText: { color: "white", fontSize: 16, fontWeight: "600", textAlign: "center" },
});
