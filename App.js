import React, { useState } from "react";
import {
  Alert,
  Button,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

const MEASUREMENTS = [
  {
    name: "Pit to Pit",
    firstPoint: "Tap the LEFT armpit.",
    secondPoint: "Tap the RIGHT armpit.",
  },
  {
    name: "Length",
    firstPoint: "Tap the top of the shirt.",
    secondPoint: "Tap the bottom hem.",
  },
  {
    name: "Shoulder",
    firstPoint: "Tap the LEFT shoulder seam.",
    secondPoint: "Tap the RIGHT shoulder seam.",
  },
  {
    name: "Sleeve",
    firstPoint: "Tap the shoulder seam.",
    secondPoint: "Tap the end of the sleeve.",
  },
  {
    name: "Hem",
    firstPoint: "Tap the LEFT bottom hem.",
    secondPoint: "Tap the RIGHT bottom hem.",
  },
];

const MAT_WIDTH_INCHES = 24;
const IMAGE_WIDTH = 330;
const IMAGE_HEIGHT = 430;

export default function App() {
  const [screen, setScreen] = useState("home");
  const [imageUri, setImageUri] = useState(null);
  const [currentMeasurementIndex, setCurrentMeasurementIndex] = useState(0);
  const [currentPoints, setCurrentPoints] = useState([]);
  const [results, setResults] = useState([]);

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission needed", "Camera permission is required.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      setScreen("measure");
    }
  }

  async function choosePhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      setScreen("measure");
    }
  }

  function handleImageTap(event) {
    const { locationX, locationY } = event.nativeEvent;

    const newPoints = [...currentPoints, { x: locationX, y: locationY }];
    setCurrentPoints(newPoints);

    if (newPoints.length === 2) {
      const [a, b] = newPoints;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const pixelDistance = Math.sqrt(dx * dx + dy * dy);

      const pixelsPerInch = IMAGE_WIDTH / MAT_WIDTH_INCHES;
      const inches = pixelDistance / pixelsPerInch;

      const measurementName = MEASUREMENTS[currentMeasurementIndex].name;

      setResults([
        ...results,
        {
          name: measurementName,
          value: inches,
        },
      ]);

      setCurrentPoints([]);

      if (currentMeasurementIndex < MEASUREMENTS.length - 1) {
        setCurrentMeasurementIndex(currentMeasurementIndex + 1);
      } else {
        setScreen("results");
      }
    }
  }

  function resetAll() {
    setScreen("home");
    setImageUri(null);
    setCurrentMeasurementIndex(0);
    setCurrentPoints([]);
    setResults([]);
  }

  if (screen === "home") {
    return (
      <View style={styles.container}>
        <Text style={styles.logo}>MeasureMate</Text>
        <Text style={styles.subtitle}>
          Fast clothing measurements for resellers.
        </Text>

        <Pressable style={styles.card} onPress={() => setScreen("shirt")}>
          <Text style={styles.cardTitle}>Measure Shirt</Text>
          <Text style={styles.cardText}>
            Chest, length, shoulder, sleeve, and hem.
          </Text>
        </Pressable>

        <Pressable style={styles.card}>
          <Text style={styles.cardTitle}>Measure Pants</Text>
          <Text style={styles.cardText}>Coming soon.</Text>
        </Pressable>

        <Pressable style={styles.card}>
          <Text style={styles.cardTitle}>History</Text>
          <Text style={styles.cardText}>Saved charts coming soon.</Text>
        </Pressable>
      </View>
    );
  }

  if (screen === "shirt") {
    return (
      <View style={styles.container}>
        <Text style={styles.pageTitle}>Measure Shirt</Text>
        <Text style={styles.subtitle}>Start with a clear flat-lay photo.</Text>

        <Pressable style={styles.primaryButton} onPress={takePhoto}>
          <Text style={styles.primaryButtonText}>Take Photo</Text>
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={choosePhoto}>
          <Text style={styles.secondaryButtonText}>Choose From Gallery</Text>
        </Pressable>

        <Pressable onPress={() => setScreen("home")}>
          <Text style={styles.backText}>Back</Text>
        </Pressable>
      </View>
    );
  }

  if (screen === "measure") {
    const currentMeasurement = MEASUREMENTS[currentMeasurementIndex];
    const prompt =
      currentPoints.length === 0
        ? currentMeasurement.firstPoint
        : currentMeasurement.secondPoint;

    return (
      <ScrollView contentContainerStyle={styles.measureContainer}>
        <Text style={styles.stepText}>
          Step {currentMeasurementIndex + 1} of {MEASUREMENTS.length}
        </Text>

        <Text style={styles.pageTitle}>{currentMeasurement.name}</Text>
        <Text style={styles.prompt}>{prompt}</Text>

        <Pressable
          style={styles.imageWrapper}
          onPress={handleImageTap}
        >
          <Image source={{ uri: imageUri }} style={styles.image} />

          {currentPoints.map((point, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  left: point.x - 7,
                  top: point.y - 7,
                },
              ]}
            />
          ))}
        </Pressable>

        <Text style={styles.helperText}>
          Tap two points on the photo. The app will move to the next measurement.
        </Text>
      </ScrollView>
    );
  }

  if (screen === "results") {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.logo}>Measurement Chart</Text>
        <Text style={styles.subtitle}>Review your flat-lay measurements.</Text>

        <View style={styles.resultBox}>
          {results.map((item, index) => (
            <View key={index} style={styles.resultRow}>
              <Text style={styles.resultName}>{item.name}</Text>
              <Text style={styles.resultValue}>{item.value.toFixed(1)}"</Text>
            </View>
          ))}
        </View>

        <View style={styles.copyBox}>
          <Text style={styles.copyTitle}>Copy for eBay</Text>
          {results.map((item, index) => (
            <Text key={index} style={styles.copyText}>
              {item.name}: {item.value.toFixed(1)}"
            </Text>
          ))}
        </View>

        <Pressable style={styles.primaryButton} onPress={resetAll}>
          <Text style={styles.primaryButtonText}>Measure Another Item</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 80,
    backgroundColor: "#F8F8F8",
  },
  measureContainer: {
    flexGrow: 1,
    alignItems: "center",
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#F8F8F8",
  },
  logo: {
    fontSize: 34,
    fontWeight: "800",
    color: "#111",
    marginBottom: 8,
  },
  pageTitle: {
    fontSize: 30,
    fontWeight: "800",
    color: "#111",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 28,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 22,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
    marginBottom: 6,
  },
  cardText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  primaryButton: {
    backgroundColor: "#111",
    padding: 18,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 14,
  },
  primaryButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    backgroundColor: "#FFF",
    padding: 18,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DDD",
    marginBottom: 22,
  },
  secondaryButtonText: {
    color: "#111",
    fontSize: 16,
    fontWeight: "700",
  },
  backText: {
    color: "#666",
    fontSize: 16,
    textAlign: "center",
  },
  stepText: {
    fontSize: 14,
    color: "#777",
    marginBottom: 8,
  },
  prompt: {
    fontSize: 17,
    color: "#333",
    marginBottom: 18,
    textAlign: "center",
  },
  imageWrapper: {
    width: IMAGE_WIDTH,
    height: IMAGE_HEIGHT,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#EEE",
    borderWidth: 1,
    borderColor: "#DDD",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  dot: {
    position: "absolute",
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#FF3B30",
    borderWidth: 2,
    borderColor: "#FFF",
  },
  helperText: {
    fontSize: 14,
    color: "#777",
    textAlign: "center",
    marginTop: 16,
    lineHeight: 20,
  },
  resultBox: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    marginBottom: 18,
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
  },
  resultName: {
    fontSize: 16,
    color: "#333",
  },
  resultValue: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111",
  },
  copyBox: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    marginBottom: 18,
  },
  copyTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 10,
  },
  copyText: {
    fontSize: 16,
    color: "#333",
    marginBottom: 4,
  },
});