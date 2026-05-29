import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";

const { width, height } = Dimensions.get("window");

export default function Index() {
  const router = useRouter();

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const slideUpAnim = useRef(new Animated.Value(80)).current;
  const dot1Anim = useRef(new Animated.Value(0.2)).current;
  const dot2Anim = useRef(new Animated.Value(0.2)).current;
  const dot3Anim = useRef(new Animated.Value(0.2)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const textSlideAnim = useRef(new Animated.Value(20)).current;
  const bgAnim = useRef(new Animated.Value(0)).current;
  const ringScaleAnim = useRef(new Animated.Value(0.8)).current;
  const ringOpacityAnim = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    // Background fade in
    Animated.timing(bgAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: false,
    }).start();

    // Entrance Animation Sequence
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.back(1.5)),
      }),
      Animated.timing(slideUpAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.exp),
      }),
      Animated.timing(textSlideAnim, {
        toValue: 0,
        duration: 900,
        useNativeDriver: true,
        delay: 200,
      }),
    ]).start();

    // Rotating Paw - Continuous
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 4000,
        useNativeDriver: true,
        easing: Easing.linear,
      })
    ).start();

    // Pulse Effect for Logo
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.12,
          duration: 1000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.quad),
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.quad),
        }),
      ])
    ).start();

    // Ring pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(ringScaleAnim, {
            toValue: 1.5,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(ringOpacityAnim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(ringScaleAnim, {
            toValue: 0.8,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(ringOpacityAnim, {
            toValue: 0.5,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();

    // Bounce animation for loading text
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -5,
          duration: 500,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.quad),
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.quad),
        }),
      ])
    ).start();

    // Loading Dots Animation
    const animateDot = (animValue, delay) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(animValue, {
            toValue: 1,
            duration: 500,
            delay,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.quad),
          }),
          Animated.timing(animValue, {
            toValue: 0.2,
            duration: 500,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.quad),
          }),
        ])
      ).start();
    };

    animateDot(dot1Anim, 0);
    animateDot(dot2Anim, 150);
    animateDot(dot3Anim, 300);

    // Progress Bar Animation
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 3000,
      useNativeDriver: false,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    }).start();

    // Auto Redirect after loading
    const timeout = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => {
        router.replace("/(tabs)/home");
      });
    }, 3200);

    return () => clearTimeout(timeout);
  }, [router]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const loadingMessages = [
    "Finding happy tails...",
    "Preparing walks...",
    "Connecting with walkers...",
    "Almost ready...",
  ];

  const [messageIndex, setMessageIndex] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 800);
    return () => clearInterval(interval);
  }, []);

  return (
    <Animated.View style={[styles.container, {
      backgroundColor: bgAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['#FFFFFF', '#F8FAFC'],
      })
    }]}>
      <StatusBar style="dark" />

      {/* Animated Rings Background */}
      <Animated.View
        style={[
          styles.ring,
          {
            transform: [{ scale: ringScaleAnim }],
            opacity: ringOpacityAnim,
          },
        ]}
      />
      <Animated.View
        style={[
          styles.ring2,
          {
            transform: [{ scale: ringScaleAnim }],
            opacity: ringOpacityAnim,
          },
        ]}
      />

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideUpAnim }]
          },
        ]}
      >
        {/* Logo Container with Rings */}
        <View style={styles.logoWrapper}>
          <Animated.View
            style={[
              styles.logoContainer,
              {
                transform: [{ scale: scaleAnim }, { scale: pulseAnim }]
              },
            ]}
          >
            <Animated.View style={{ transform: [{ rotate }] }}>
              <Ionicons name="paw" size={62} color="#2563EB" />
            </Animated.View>
          </Animated.View>
        </View>

        <Animated.Text
          style={[
            styles.appName,
            {
              opacity: fadeAnim,
              transform: [{ translateY: textSlideAnim }]
            }
          ]}
        >
          Walk My Pet
        </Animated.Text>

        <Animated.View style={{
          opacity: fadeAnim,
          transform: [{ translateY: textSlideAnim }]
        }}>
          <Text style={styles.tagline}>Happy walks for happy pets</Text>
          <View style={styles.underline} />
        </Animated.View>

        {/* Loader Section */}
        <Animated.View
          style={[
            styles.loaderContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: fadeAnim }]
            },
          ]}
        >
          {/* Progress Bar */}
          <View style={styles.progressBarContainer}>
            <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
          </View>

          {/* Rotating Loading Messages */}
          <Animated.Text
            style={[
              styles.loadingText,
              { transform: [{ translateY: bounceAnim }] }
            ]}
          >
            {loadingMessages[messageIndex]}
          </Animated.Text>

          {/* Dots Container */}
          <View style={styles.dotsContainer}>
            <Animated.View style={[styles.dot, {
              opacity: dot1Anim,
              transform: [{ scale: dot1Anim }]
            }]} />
            <Animated.View style={[styles.dot, {
              opacity: dot2Anim,
              transform: [{ scale: dot2Anim }]
            }]} />
            <Animated.View style={[styles.dot, {
              opacity: dot3Anim,
              transform: [{ scale: dot3Anim }]
            }]} />
          </View>

          {/* Percentage */}
          <Animated.Text style={styles.percentageText}>
            {progressAnim.interpolate({
              inputRange: [0, 1],
              outputRange: ["0", "100"],
            })}
            %
          </Animated.Text>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  ring: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: '#2563EB',
    opacity: 0.5,
  },
  ring2: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 1.5,
    borderColor: '#93C5FD',
    opacity: 0.3,
  },
  content: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  logoWrapper: {
    marginBottom: 24,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  appName: {
    fontSize: 42,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 16,
    color: "#64748B",
    textAlign: "center",
    fontWeight: "500",
  },
  underline: {
    width: 70,
    height: 3,
    backgroundColor: "#2563EB",
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 48,
  },
  loaderContainer: {
    alignItems: "center",
    width: '100%',
    marginTop: 10,
  },
  progressBarContainer: {
    width: width * 0.7,
    height: 4,
    backgroundColor: "#E2E8F0",
    borderRadius: 2,
    marginBottom: 28,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: "#2563EB",
    borderRadius: 2,
  },
  loadingText: {
    fontSize: 15,
    color: "#64748B",
    fontWeight: "500",
    marginBottom: 16,
    textAlign: "center",
  },
  dotsContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#2563EB",
  },
  percentageText: {
    fontSize: 14,
    color: "#2563EB",
    fontWeight: "700",
  },
});